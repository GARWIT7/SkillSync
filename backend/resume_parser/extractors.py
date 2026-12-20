
from pathlib import Path
from zipfile import ZipFile, BadZipFile

from pypdf import PdfReader
from docx import Document


# File restrictions
MAX_FILE_SIZE = 5 * 1024 * 1024
MAX_PAGES = 20
MAX_TEXT_LENGTH = 30000

# DOCX archive restrictions
MAX_DOCX_UNCOMPRESSED_SIZE = 25 * 1024 * 1024
MAX_DOCX_ENTRY_SIZE = 10 * 1024 * 1024
MAX_DOCX_ENTRIES = 500
MAX_COMPRESSION_RATIO = 100

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


class ResumeExtractionError(Exception):
    """Raised when resume text cannot be extracted."""

    pass


def validate_docx_archive(archive):
    """Validate DOCX archive metadata before extraction."""

    entries = archive.infolist()

    if len(entries) > MAX_DOCX_ENTRIES:
        raise ResumeExtractionError(
            "DOCX contains too many internal files."
        )

    total_uncompressed_size = 0
    seen_names = set()

    for entry in entries:

        if entry.filename in seen_names:
            raise ResumeExtractionError(
                "DOCX contains duplicate internal files."
            )

        seen_names.add(entry.filename)

        if entry.is_dir():
            continue

        if entry.flag_bits & 0x1:
            raise ResumeExtractionError(
                "Encrypted DOCX files are not supported."
            )

        if entry.file_size > MAX_DOCX_ENTRY_SIZE:
            raise ResumeExtractionError(
                "DOCX contains an oversized internal file."
            )

        total_uncompressed_size += entry.file_size

        if total_uncompressed_size > MAX_DOCX_UNCOMPRESSED_SIZE:
            raise ResumeExtractionError(
                "DOCX decompressed size exceeds the allowed limit."
            )

        if entry.file_size > 0:

            if entry.compress_size == 0:
                raise ResumeExtractionError(
                    "DOCX contains invalid compressed data."
                )

            compression_ratio = (
                entry.file_size / entry.compress_size
            )

            if compression_ratio > MAX_COMPRESSION_RATIO:
                raise ResumeExtractionError(
                    "DOCX contains suspiciously compressed data."
                )


def validate_file_signature(uploaded_file, extension):
    """Validate file signatures and DOCX internal structure."""

    try:
        uploaded_file.seek(0)
        header = uploaded_file.read(8)

        if extension == ".pdf":

            if not header.startswith(b"%PDF-"):
                raise ResumeExtractionError(
                    "The uploaded file is not a valid PDF."
                )

        elif extension == ".docx":

            if not header.startswith(b"PK\x03\x04"):
                raise ResumeExtractionError(
                    "The uploaded file is not a valid DOCX."
                )

            uploaded_file.seek(0)

            try:
                with ZipFile(uploaded_file, "r") as archive:

                    validate_docx_archive(archive)

                    file_names = set(archive.namelist())

                    required_files = {
                        "[Content_Types].xml",
                        "_rels/.rels",
                        "word/document.xml",
                    }

                    if not required_files.issubset(file_names):
                        raise ResumeExtractionError(
                            "The DOCX file has an invalid structure."
                        )

            except BadZipFile as exc:
                raise ResumeExtractionError(
                    "The DOCX file is invalid or corrupted."
                ) from exc

    finally:
        uploaded_file.seek(0)


def validate_resume_file(uploaded_file):
    """Validate resume extension, size and file content."""

    extension = Path(uploaded_file.name).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise ResumeExtractionError(
            "Only PDF and DOCX files are supported."
        )

    if uploaded_file.size == 0:
        raise ResumeExtractionError(
            "The uploaded file is empty."
        )

    if uploaded_file.size > MAX_FILE_SIZE:
        raise ResumeExtractionError(
            "Resume file size must not exceed 5 MB."
        )

    validate_file_signature(uploaded_file, extension)

    return extension


def append_text_part(text_parts, text, current_length):
    """Append extracted text while enforcing the text limit."""

    if not text or not text.strip():
        return current_length

    separator_length = 1 if text_parts else 0

    new_length = (
        current_length
        + separator_length
        + len(text)
    )

    if new_length > MAX_TEXT_LENGTH:
        raise ResumeExtractionError(
            "Resume contains too much text."
        )

    text_parts.append(text)

    return new_length


def extract_pdf_text(uploaded_file):
    """Extract readable text from a PDF resume."""

    reader = PdfReader(uploaded_file)

    if reader.is_encrypted:
        raise ResumeExtractionError(
            "Password-protected PDFs are not supported."
        )

    if len(reader.pages) > MAX_PAGES:
        raise ResumeExtractionError(
            "PDF must not exceed 20 pages."
        )

    text_parts = []
    current_length = 0

    for page in reader.pages:

        page_text = page.extract_text()

        current_length = append_text_part(
            text_parts,
            page_text,
            current_length
        )

    return "\n".join(text_parts)


def extract_docx_text(uploaded_file):
    """Extract readable text from DOCX paragraphs and tables."""

    document = Document(uploaded_file)

    text_parts = []
    current_length = 0

    # Extract paragraph text
    for paragraph in document.paragraphs:

        current_length = append_text_part(
            text_parts,
            paragraph.text,
            current_length
        )

    # Extract table text
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:

                current_length = append_text_part(
                    text_parts,
                    cell.text,
                    current_length
                )

    return "\n".join(text_parts)


def extract_resume_text(uploaded_file):
    """Validate and extract readable text from an uploaded resume."""

    try:
        extension = validate_resume_file(uploaded_file)

        uploaded_file.seek(0)

        if extension == ".pdf":
            text = extract_pdf_text(uploaded_file)

        else:
            text = extract_docx_text(uploaded_file)

    except ResumeExtractionError:
        raise

    except Exception as exc:
        raise ResumeExtractionError(
            "Unable to read the resume. "
            "The file may be invalid or corrupted."
        ) from exc

    finally:
        uploaded_file.seek(0)

    text = text.strip()

    if not text:
        raise ResumeExtractionError(
            "No readable text found in the resume. "
            "Scanned documents are not supported."
        )

    if len(text) > MAX_TEXT_LENGTH:
        raise ResumeExtractionError(
            "Resume contains too much text."
        )

    return text

# SkillSync

### AI-Powered Career and Skill Gap Analysis Platform

SkillSync is a full-stack career management platform designed to help students and job seekers manage job applications, identify technical skill gaps, organize interviews, and build personalized learning strategies using artificial intelligence.

The platform combines career management tools with AI-powered job description analysis, semantic skill matching, and intelligent resume processing.

## Key Features

### Career Management

- User registration and authentication using JWT.
- Job application tracking with status management.
- Search and filter job applications.
- Technical skill management with proficiency levels.
- Interview scheduling and management.
- Dashboard with application statistics and success rates.
- Personalized user profile management.
- Responsive user interface.
- User-specific data isolation.

### AI-Powered Skill Gap Analysis

- Analyze job descriptions using the Gemini API.
- Extract required and optional technical skills.
- Compare job requirements with existing user skills.
- Calculate deterministic skill match scores.
- Identify missing technical skills.
- Generate personalized learning recommendations.
- Maintain previous analysis history.
- Normalize technology names and common aliases.

### Semantic Skill Matching

- AI-powered text embeddings.
- Cosine similarity-based skill comparisons.
- Context-aware identification of related technologies.
- Curated technical skill knowledge base.
- Embedding caching to reduce redundant API calls.
- Semantic recommendations without artificially increasing exact-match scores.

### AI-Powered Resume Import

- Upload PDF and DOCX resume files.
- Extract resume text using pypdf and python-docx.
- Extract profile information and technical skills using Gemini.
- Validate AI responses using Pydantic schemas.
- Review and edit extracted information before importing.
- Select individual technical skills for import.
- Assign skill proficiency levels manually.
- Fill empty profile fields automatically after confirmation.
- Replace existing profile information only with explicit approval.
- Preserve existing skill proficiency levels.
- Prevent duplicate skill records.
- Import profile information and skills using atomic database transactions.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS, Vite |
| HTTP Client | Axios |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL |
| Authentication | JWT, Simple JWT |
| Artificial Intelligence | Google Gemini API |
| Semantic Matching | Text Embeddings, Cosine Similarity |
| Data Validation | Pydantic, DRF Serializers |
| Document Processing | pypdf, python-docx |
| Containerization | Docker, Docker Compose |
| Web Server | Gunicorn, Nginx |
| Static File Management | WhiteNoise |
| Continuous Integration | GitHub Actions |
| Version Control | Git, GitHub |
| Observability | Python Logging |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Client]
    B --> C[Django REST API]
    C --> D[JWT Authentication]
    D --> E[Application Services]
    E --> F[PostgreSQL Database]
    E --> G[AI Analyzer]
    E --> H[Resume Parser]
    G --> I[Gemini API]
    H --> J[File Validation and Text Extraction]
    J --> K[PII Redaction]
    K --> I
    I --> L[Structured Response Validation]
    L --> E
```

The application follows a modular full-stack architecture with separate frontend, API, business logic, database, and AI integration layers.

## Resume Import Workflow

```mermaid
flowchart TD
    A[Upload PDF or DOCX] --> B[User Consent]
    B --> C[File Validation]
    C --> D[Text Extraction]
    D --> E[PII Redaction]
    E --> F[Gemini AI Extraction]
    F --> G[Pydantic Validation]
    G --> H[Skill Normalization]
    H --> I[Editable Preview]
    I --> J[User Confirmation]
    J --> K[Atomic Database Import]
    K --> L[Updated Profile and Skills]
```

Resume information is reviewed and explicitly confirmed by the user before being saved to the database.

## Security and Privacy

### Authentication and Authorization

- JWT-based authentication with access and refresh tokens.
- Protected API endpoints.
- User-specific data isolation.
- Ownership-based access control.
- Environment-based secret management.

### Resume Processing Security

- PDF and DOCX file signature validation.
- Maximum file size of 5 MB.
- PDF page count and extracted text limits.
- DOCX archive size and compression ratio checks.
- Best-effort redaction of unnecessary personally identifiable information.
- Explicit consent before external AI processing.
- Prompt injection mitigation through system instructions.
- Structured AI response validation.
- Separate parsing and importing endpoints.
- Explicit confirmation before database changes.

### Database Integrity

- Case-insensitive unique skill constraints.
- Database-level proficiency validation.
- Atomic profile and skill imports.
- PostgreSQL row-level locking during resume imports.
- Transaction rollback on failed imports.
- Duplicate skill conflict handling.
- Preservation of existing skill proficiency levels.

### API Protection and Observability

- User-based API throttling.
- Resume parsing limited to three requests per minute.
- Resume importing limited to ten requests per minute.
- Centralized resume API exception handling.
- Generic responses for unexpected internal errors.
- Application event logging.
- Processing duration measurement.
- Privacy-aware logging that excludes raw resume content and exception messages.

These controls reduce common security and privacy risks but do not guarantee complete protection against malicious documents, prompt injection, or personal information exposure.

## Project Structure

```text
SkillSync/
|
|-- .github/
|   `-- workflows/
|       `-- ci.yml
|
|-- backend/
|   |-- config/
|   |-- users/
|   |-- applications/
|   |-- skills/
|   |-- interviews/
|   |-- analyzer/
|   |-- resume_parser/
|   |   |-- ai_service.py
|   |   |-- extractors.py
|   |   |-- privacy.py
|   |   |-- schemas.py
|   |   |-- serializers.py
|   |   |-- services.py
|   |   |-- urls.py
|   |   `-- views.py
|   |-- manage.py
|   |-- requirements.txt
|   `-- Dockerfile
|
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- App.jsx
|   |   |-- Analyzer.jsx
|   |   |-- ResumeImport.jsx
|   |   |-- ResumePreview.jsx
|   |   `-- ResumeUpload.jsx
|   |-- package.json
|   `-- Dockerfile
|
`-- README.md
```

## Resume Import API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/resume/parse/` | Validate and extract resume information |
| POST | `/api/resume/import/` | Import reviewed and confirmed information |

Both endpoints require authentication.

The parsing endpoint accepts multipart form data containing a resume file and user consent.

The importing endpoint accepts JSON containing reviewed profile information, selected skills, approved profile replacements, and confirmation.

## Local Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Git
- Gemini API key for AI-powered features
- Docker and Docker Compose (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/GARWIT7/SkillSync.git
cd SkillSync
```

### 2. Configure the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

On Linux or macOS:

```bash
source venv/bin/activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Create a local `.env` file inside the backend directory.

Configure the Django secret key, PostgreSQL connection settings, allowed hosts, Gemini API key, and Gemini model using the environment variables supported by the Django settings.

Never commit real credentials or API keys to version control.

### 3. Apply Database Migrations

```bash
python manage.py migrate
```

### 4. Start the Backend

```bash
python manage.py runserver
```

The default backend address is:

```text
http://127.0.0.1:8000/
```

### 5. Configure the Frontend

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000/api/
```

Start the development server:

```bash
npm run dev
```

The default frontend address is:

```text
http://localhost:5173/
```

### 6. Docker Setup

After configuring the required environment variables, run from the project root:

```bash
docker compose up --build -d
```

Inspect running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Stop the containers:

```bash
docker compose down
```

## Continuous Integration

SkillSync uses GitHub Actions to automate code quality and build verification.

The existing CI pipeline includes:

### Backend

- Python dependency installation.
- PostgreSQL test database configuration.
- Django system checks.
- Migration consistency checks.
- Database migrations.
- Existing automated backend tests.

### Frontend

- Node.js dependency installation.
- ESLint checks.
- Production build verification.

The pipeline runs on configured pushes and pull requests targeting the main branch.

## Testing and Quality Assurance

The project includes existing automated backend tests and manual verification of the resume import workflow.

Resume import verification has focused on:

- File validation.
- AI response validation.
- Personal information redaction.
- Authentication and authorization.
- Duplicate skill prevention.
- Profile replacement rules.
- Database integrity.
- Transaction rollback.
- Concurrent skill imports.
- Exception handling.
- Privacy-aware logging.

Dedicated automated regression coverage for the resume import feature is planned as a future improvement.

## Screenshots

Application screenshots and demonstration videos will be added in a future documentation update.

## Current Project Status

| Component | Status |
|---|---|
| Career management platform | Implemented |
| AI skill gap analyzer | Implemented |
| Semantic skill matching | Implemented |
| AI resume import | Implemented |
| JWT authentication | Implemented |
| PostgreSQL integration | Implemented |
| Docker containerization | Implemented |
| GitHub Actions CI | Implemented |
| Dedicated resume regression tests | Planned |
| Production deployment | Pending |
| Continuous deployment | Planned |

## Future Improvements

- Dedicated automated resume import regression tests.
- Production cloud deployment.
- Continuous deployment pipeline.
- Distributed caching and rate limiting using Redis.
- Background AI processing using task queues.
- Job application reminders and notifications.
- AI-powered interview preparation.
- Resume-to-job-description compatibility analysis.
- Advanced monitoring and application metrics.
- Improved accessibility and frontend test coverage.

## Engineering Concepts Demonstrated

- REST API design.
- Full-stack application architecture.
- AI service integration.
- Structured AI output validation.
- Semantic similarity and embeddings.
- Authentication and authorization.
- Database normalization and constraints.
- Transaction management.
- Concurrency control.
- Defensive programming.
- Privacy-aware data processing.
- Containerization.
- Continuous integration.
- Application observability.

## Author

**Garwit**

GitHub: [GARWIT7](https://github.com/GARWIT7)

Developed as a full-stack software engineering portfolio project focused on career management, artificial intelligence, backend engineering, and modern DevOps practices.
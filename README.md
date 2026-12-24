# SkillSync

### AI-Powered Career and Skill Gap Analysis Platform

SkillSync is a full-stack career management platform for students and job seekers. It combines application tracking, interview scheduling, technical skill management, AI-powered job description analysis, semantic skill matching and intelligent resume processing.

**Live demo:** [Launch SkillSync](https://skill-sync-plum-ten.vercel.app/)

![SkillSync dashboard](docs/screenshots/dashboard.webp)

## Key Features

### Career Management

- JWT registration and authentication with user-specific data isolation.
- Job application tracking, status management, search and filtering.
- Technical skill management with proficiency levels.
- Interview scheduling and management.
- Dashboard statistics, application status visualization and success rates.
- Personalized profile management.

### AI-Powered Skill Gap Analysis

- Extract required and optional technical skills from job descriptions using Gemini.
- Normalize technology names and aliases, compare existing skills and calculate deterministic exact-match scores.
- Identify missing skills, generate personalized learning recommendations and maintain analysis history.

### Semantic Skill Matching

- Text embeddings and cosine similarity for context-aware identification of related technologies.
- Curated technical skill knowledge base and embedding caching to reduce redundant API calls.
- Semantic recommendations without artificially increasing exact-match scores.

### AI-Powered Resume Import

- PDF and DOCX uploads with text extraction using pypdf and python-docx.
- Gemini profile and technical skill extraction with Pydantic response validation.
- Editable preview, individual skill selection and manual proficiency assignment.
- Fill empty profile fields after confirmation; replace existing information only with explicit approval.
- Preserve existing skill proficiency, prevent duplicates and import using atomic database transactions.

### Carbon Spectrum UI

- Custom dark design system with orange primary actions and feature-specific accent colors.
- Reusable cards, buttons, badges, inputs, dialogs, loading indicators and empty states.
- Responsive navigation, dashboard charts, inline feedback and reduced-motion support.

## Application Screenshots

### Authentication
![Login](docs/screenshots/login.webp)

### Dashboard
![Dashboard details](docs/screenshots/dashboard-details.webp)

### Application Tracking
![Applications](docs/screenshots/applications.webp)

### Skill Management
![Skills overview](docs/screenshots/skills.webp)
![Skill cards](docs/screenshots/skills-details.webp)

### Interview Management
![Interviews](docs/screenshots/interviews.webp)
![Interview details](docs/screenshots/interview-details.webp)

### AI Skill Gap Analyzer
![AI Analyzer](docs/screenshots/ai-analyzer.webp)
![Analysis history](docs/screenshots/analysis-history.webp)

### Intelligent Resume Import
![Resume import workflow](docs/screenshots/resume-import.webp)
![Resume upload and consent](docs/screenshots/resume-upload.webp)

### Profile Management
![Profile](docs/screenshots/profile.webp)

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS, Vite, Lucide React |
| HTTP Client | Axios |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL (Neon) |
| Frontend Hosting | Vercel |
| Backend Hosting | EthioDeploy |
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

The application follows a modular full-stack architecture with separate frontend, API, business logic, database and AI integration layers.

## Production Deployment

```mermaid
flowchart TD
    A[Browser] --> B[Vercel - React Frontend]
    B -->|HTTPS REST API / JWT| C[EthioDeploy - Django / Gunicorn / Docker]
    C --> D[Neon PostgreSQL]
    C --> E[Google Gemini API]
```

| Service | Deployment |
|---|---|
| Frontend | [Vercel live application](https://skill-sync-plum-ten.vercel.app/) |
| Backend | EthioDeploy, containerized Django API |
| Database | Neon PostgreSQL, with 204 curated technical skills seeded |
| AI | Google Gemini generation and embeddings |
| CI | GitHub Actions |

Production secrets are configured through backend hosting environment variables, not embedded in the frontend. Database migrations and skill seeding were performed separately from the backend startup command.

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

Resume information is reviewed and explicitly confirmed before being saved to the database.

## Security and Privacy

### Authentication and Authorization

- JWT access and refresh tokens, protected endpoints, user-specific data isolation and ownership-based access control.
- Environment-based secret management.

### Resume Processing Security

- PDF and DOCX file signature validation; maximum file size of 5 MB.
- PDF page count and extracted text limits; DOCX archive size and compression ratio checks.
- Best-effort redaction of unnecessary personally identifiable information.
- Explicit consent before external AI processing.
- Prompt injection mitigation through system instructions and structured AI response validation.
- Separate parsing and importing endpoints with explicit confirmation before database changes.

### Database Integrity

- Case-insensitive unique skill constraints and database-level proficiency validation.
- Atomic imports, PostgreSQL row-level locking and transaction rollback on failed imports.
- Duplicate skill conflict handling and preservation of existing proficiency levels.

### API Protection and Observability

- User-based API throttling: resume parsing three requests per minute, importing ten requests per minute.
- Centralized resume API exception handling and generic responses for unexpected internal errors.
- Application event logging, processing duration measurement and privacy-aware logging excluding raw resume content and exception messages.

These controls reduce common risks but do not guarantee complete protection against malicious documents, prompt injection or personal information exposure.

## Project Structure

```text
SkillSync/
|-- .github/workflows/ci.yml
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
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |   |-- layout/
|   |   |   `-- ui/
|   |   |-- pages/Dashboard.jsx
|   |   |-- App.jsx
|   |   |-- Analyzer.jsx
|   |   |-- ResumeImport.jsx
|   |   |-- ResumePreview.jsx
|   |   |-- ResumeUpload.jsx
|   |   `-- index.css
|   |-- package.json
|   `-- Dockerfile
|-- docs/screenshots/
`-- README.md
```

## Resume Import API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/resume/parse/` | Validate and extract resume information |
| POST | `/api/resume/import/` | Import reviewed and confirmed information |

Both endpoints require authentication. Parsing accepts multipart form data containing a resume file and consent. Importing accepts JSON containing reviewed profile information, selected skills, approved profile replacements and confirmation.

## Local Installation and Setup

### Prerequisites

Python, Node.js and npm, PostgreSQL, Git, a Gemini API key for AI features, and optionally Docker and Docker Compose.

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

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Linux or macOS:

```bash
source venv/bin/activate
```

```bash
pip install -r requirements.txt
```

Create a local `.env` file inside `backend/`. Configure the Django secret key, PostgreSQL connection settings, allowed hosts, Gemini API key and Gemini model using the environment variables supported by Django settings. Never commit real credentials or API keys.

### 3. Apply Database Migrations

```bash
python manage.py migrate
```

### 4. Start the Backend

```bash
python manage.py runserver
```

Default backend address: http://127.0.0.1:8000/

### 5. Configure the Frontend

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
```

Create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api/
```

```bash
npm run dev
```

Default frontend address: http://localhost:5173/

### 6. Docker Setup

After configuring the required environment variables, run from the project root:

```bash
docker compose up --build -d
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop containers:

```bash
docker compose down
```

## Continuous Integration

GitHub Actions automates code quality and build verification on configured pushes and pull requests targeting main.

- **Backend:** Python dependency installation, PostgreSQL test database configuration, Django system checks, migration consistency checks, migrations and existing automated tests.
- **Frontend:** Node.js dependency installation, ESLint and production build verification.

## Testing and Quality Assurance

The project includes existing automated backend tests and manual verification of the resume import workflow. Verification has focused on file validation, AI response validation, personal information redaction, authentication, authorization, duplicate prevention, profile replacement rules, database integrity, rollback, concurrent imports, exception handling and privacy-aware logging.

Manual production verification covered registration and login, application functionality, AI skill gap analysis, resume import, persistence after refresh and re-login, and basic isolation between two accounts. These checks are not a comprehensive security audit.

Dedicated automated resume import regression coverage is planned. The screenshots demonstrate the redesigned desktop interface, not comprehensive functional or responsive test coverage.

## Current Project Status

| Component | Status |
|---|---|
| Career management platform | Implemented |
| AI skill gap analyzer | Implemented |
| Semantic skill matching | Implemented |
| AI resume import | Implemented |
| Carbon Spectrum UI | Implemented |
| JWT authentication | Implemented |
| PostgreSQL integration | Implemented |
| Docker containerization | Implemented |
| GitHub Actions CI | Implemented |
| Dedicated resume regression tests | Planned |
| Production deployment | Deployed; core functionality manually verified |
| Least-privilege production database role | Pending |
| DNS reliability and HTTPS configuration verification | Pending |
| Continuous deployment | Planned |

## Future Improvements

- Dedicated automated resume import regression tests.
- Dedicated continuous deployment pipeline.
- Restrict the production application database role to required permissions.
- Investigate intermittent backend DNS resolution and complete HTTPS configuration verification.
- Distributed caching and rate limiting using Redis.
- Background AI processing using task queues.
- Job application reminders and notifications.
- AI-powered interview preparation.
- Resume-to-job-description compatibility analysis.
- Advanced monitoring and application metrics.
- Improved accessibility and frontend test coverage.

## Engineering Concepts Demonstrated

REST API design, modular full-stack architecture, reusable UI components, AI service integration, structured AI output validation, semantic similarity and embeddings, authentication and authorization, database normalization and constraints, transaction management, concurrency control, defensive programming, privacy-aware data processing, containerization, continuous integration and application observability.

## Author

**Garwit** — [GARWIT7](https://github.com/GARWIT7)

Developed as a full-stack software engineering portfolio project focused on career management, artificial intelligence, backend engineering and modern DevOps practices.

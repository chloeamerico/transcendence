*This project has been created as part of the 42 curriculum by tgastelu, camerico, lleichtn, xlebecq.*

# AI Match - ft_transcendence

## Description

AI Match is a full-stack web application built for the 42 ft_transcendence project.

The application helps users discover, compare, learn about, and interact with AI tools. It combines a React frontend, a Fastify backend, a MariaDB database, Prisma ORM, Docker deployment, HTTPS routing through Nginx, ModSecurity WAF, HashiCorp Vault for secrets, OAuth authentication, internationalization, a public API, LLM advisor chats, import/export features, GDPR workflows, learning content, games, and a custom UI design system.

Main features:

- User registration, login, session handling, profile and settings pages
- OAuth entry points for Google, Github, and 42 authentication
- AI tools catalogue with search, filters, details, and comparison
- AI advisor experience to help users select relevant tools
- Learning courses and quiz content
- Games and leaderboard endpoints
- Public API protected by API keys
- Data export and import in JSON, CSV, and XML
- GDPR data export and account deletion with email confirmation
- HTTPS access through Nginx
- ModSecurity WAF and HashiCorp Vault integration

## Instructions

### Prerequisites

You need:

- Docker
- Docker Compose
- Git
- Google Chrome, latest stable version

The project is intended to run with Docker. Node.js and npm do not need to be installed on the host machine because they are installed inside the containers.

### Environment Configuration

Credentials and environment variables are stored in a local `.env` file at the root of the repository.

This `.env` file is intentionally not committed to Git. It is provided separately at the beginning of the evaluation, then placed at the repository root before running the project.

The repository provides a `.env.example` file as a template for the required environment variables.

Never commit real credentials, API keys, OAuth secrets, or production tokens.

### Run

From the repository root:

With Docker (default):
```bash
make
```

With Podman (e.g. on 42 school machines):
```bash
make ENGINE=podman
```

The application is available at:

```txt
https://localhost:8083
```

Additional local services:

```txt
Mailpit UI: https://localhost:8025
Vault proxy: https://localhost:8203
```

### Stop

With Docker:
```bash
make down
```

With Podman:
```bash
make ENGINE=podman down
```

### Full Clean Restart

This removes all volumes and recreates the database and services from scratch:

With Docker:
```bash
make re
```

With Podman:
```bash
make ENGINE=podman re
```

This target stops the project, prunes all resources and starts a fresh build.

## Team Information

| Member | Role(s) | Responsibilities |
| --- | --- | --- |
| tgastelu | Product Owner, frontend/full-stack developer | Product vision, user flows, authentication UI, AI tools interface, frontend integration |
| camerico | Project Manager / Scrum Master, frontend developer | Team coordination, UI work, user-facing pages, content integration |
| lleichtn | Developer, games/content logic | Game module, Tic Tac Toe, AI Quiz, Prompt Judge, leaderboard, match history, matchmaking support |
| xlebecq | Technical Lead / Architect, backend/API/GDPR developer | Backend architecture, public API, API key system, import/export, GDPR backend, Docker/security integration, backend testing |

## Project Management

The team assigned the required project roles at the beginning of the project. Because the team had four members, some members handled multiple responsibilities, including product direction, coordination, implementation, testing, and integration.

The Product Owner kept the application goal focused on an AI tools discovery and learning platform. The project Manager / Scrum Master helped organize work, synchronize progress, and keep integration moving.
All members contributed as developers on their own feature areas.

The team used Git branches to split and integrate the work. Feature branches were created for individual modules and merged into integration branches before being pushed to the shared repository.

The work was organized by area:

- Frontend pages and UI
- Backend routes and authentication
- Database schema and Prisma access
- Public API and import/export
- GDPR workflows
- Docker, Nginx, Vault, and WAF setup
- Testing and integration

Project management tools and communication channels:

| Tool / Channel | Usage |
| --- | --- |
| Git / GitHub branches | Feature separation, integration branches, merges and shared history |
| WhatsApp group | Fast daily communication, questions, availability and coordination |
| Team meetings and live syncs | Planning, debugging, integration decisions and demo preparation |
| Manual review and live testing | Verification of important backend, frontend, Docker and module changes |

Communication and coordination were handled through the WhatsApp group, team discussions, regular synchronization, branch review, and manual integration testing. The team also used live demonstrations of each feature area to verify that modules could be explained and tested during evaluation.

## Technical Stack

### Frontend

- React
- Typescript
- Vite
- React Router
- i18next / react-i18next
- Tailwind CSS and custom CSS
- Lucide React icons
- React Markdown
- OAuth frontend libraries

React was chosen for its component model, ecosystem, routing support and suitability for a modern single-page application.

### Backend

- Node.js
- TypeScript
- Fastify
- Fastify JWT
- Fastify Cookie
- Prisma ORM
- MariaDB
- JWT session cookies
- Nodemailer
- Node Vault client
- External LLM API through API Hub

Fastify was chosen because it is lightweight, fast, and provides a clear route/plugin structure for backend development.

### Database

- MariaDB
- Prisma schema and generated Prisma client

MariaDB stores users, API keys, personal AI tools, shared application data, GDPR requests, LLM chats, and messages.

### DevOps and Security

- Docker Compose
- Podman compatibility
- Nginx reverse proxy
- HTTPS with self-signed certificates for local development
- ModSecurity WAF with OWASP CRS
- HashiCorp Vault
- Mailpit for local email testing
- `.dockerignore`
- `.env` ignored from Git

Docker Compose is used so the project can run with a single command.

### Vault Secret Flow

The local `.env` file is used only as the initial source of secrets. During startup, the Vault container reads these environment values, stores them in HashiCorp Vault, and exposes them to the backend through a limited AppRole policy.

The backend then reads the required secrets from Vault, including database credentials, OAuth credentials, JWT secret, SMTP configuration and the LLM API key. This keeps real credentials out of the Git repository.

## Database Schema

The database schema is defined with Prisma in:

```txt
srcs/back/tools/prisma/schema.prisma
```

Visual schema:

![MariaDB schema](docs/mariadb-schema.svg)

The visual schema shows the main tables, relationships, key fields and data types used by the application.

Main Models:
| Model | Purpose |
| --- | --- |
| `User` | Stores account data, OAuth data, session id, language id, course id, API relations and GDPR relations |
| `Api` | Stores hashed public API keys linked to users |
| `UserApiTool` | Stores personal AI tools created through the public API |
| `Data` | Stores shared application datasets as JSON metadata |
| `Llm_chats` | Stores LLM chat sessions |
| `Message` | Stores messages linked to an LLM chat |
| `GdprRequest` | Stores export/delete confirmation tokens with expiration dates |

Important relations:

- `Api` entries are linked to `User`; the backend keeps only the latest generated API key active.
- One `User` can have many `UserApiTool` entries.
- One `User` can have many `GdprRequest` entries.
- One `User` can have many `Llm_chats`.
- One `Llm_chats` can have many `Message` entries.

## Features List

| Feature | Main contributors | Description |
| --- | --- | --- |
| User authentication and profile | camerico | Account creation, salted password hashing, login, logout, session cookie, profile and settings pages |
| OAuth entry points | tgastelu | Google, Github and 42 OAuth routes and frontend entry points |
| AI tools catalogue | lleichtn | Search filters, details, visual browsing and comparison of AI tools |
| AI advisor | tgastelu | User-facing recommendation experience to help users choose relevant AI tools |
| Courses | tgastelu, lleichtn | Learning content about AI usage, prompts and workflows in multiple language files |
| Games | lleichtn | Game pages and backend endpoints around AI learning and user experience |
| Public API | xlebecq | API key system, public AI tools endpoints, documentation, rate limiting and validation |
| Import/export | xlebecq | Personal tool export in JSON/CSV/XML and bulk import with validation |
| GDPR workflows | xlebecq | Personal data export and account deletion with email confirmation tokens |
| Docker integration | xlebecq, tgastelu | Docker Compose services, container startup, local services and deployment adjustments |
| API integration | xlebecq | Public API integration, API key flow, Nginx API routing and API documentation access |

### Games

The project includes a games section mainly developed around learning and practicing AI concepts.

Implemented games and game systems:

- Tic Tac Toe: playable board game with backend move validation and AI moves.
- AI Quiz: question-based game using AI/course-related quiz data, with level and chapter filters.
- Prompt Judge: training game where users identify whether a prompt is good or bad and receive explanations.

### Frontend Pages

The frontend is a React single-page application with the following user-facing pages:

| Route | Purpose |
| --- | --- |
| `/` | Home page and application entry point |
| `/listing` | AI tools catalogue with search, filters, sorting, pagination, details and comparison |
| `/advisor` | AI advisor chat and recommendation experience |
| `/courses` | Learning content and course progression |
| `/games` | Tic Tac Toe, AI Quiz and Prompt Judge games |
| `/login` | User login and OAuth entry points |
| `/signup` | User registration and OAuth entry points |
| `/profil` | User profile |
| `/settings` | Account settings, API key generation and GDPR actions |
| `/privacy-policy` | Privacy Policy page |
| `/terms-of-service` | Terms of Service page |

### Advanced Search

The AI tools listing provides an advanced search experience with:

- text search
- category filtering
- pricing filtering
- sorting
- pagination
- details panel
- tool comparison selection

This supports the advanced search module by combining search, filters, sorting and pagination in the same catalogue workflow.

### Design System

The frontend uses a custom visual system built from reusable React components, shared styling, common spacing, repeated card patterns, icons and consistent controls.

Reusable UI components include:

- `Header`
- `Sidebar`
- `Footer`
- `AiCard`
- `AiLogo`
- `ListingFilters`
- `ListingHeader`
- `Pagination`
- `SelectedAiBar`
- `DetailsPanel`
- `ComparisonView`
- `progressBar`
- `progressCircle`

The interface also uses shared colors, typography choices, Lucide icons, cards, filters, selectors and navigation patterns across the application.

### LLM Advisor

The AI advisor provides a chat-based assistant experience. Conversations are stored in the database through `Llm_chats` and `Message` records.

The LLM system supports:

- creating chat conversations
- storing user and assistant messages
- loading previous conversations
- renaming conversations
- deleting conversations
- sending user messages to an external LLM API
- returning assistant responses to the frontend

The `.env` file provided for evaluation must contain a valid LLM API key for this feature to work.

### Public API

The public API allows external clients to interact with the AI tools database through a secured API key.

The API includes:

- API key generation for logged-in users
- Hashed API key storage
- Old API key invalidation when a new one is generated
- API key authentication using the `api-key` header
- Rate limiting
- Public JSON documentation
- Public text documentation
- CRUD routes for personal AI tools
- Input validation

Documentation routes:

```txt
GET /api
GET /api/docs
```

Public API routes:

```txt
GET     /api/ai/tools
GET     /api/ai/tools/:slug
POST    /api/ai/tools
PUT     /api/ai/tools/:slug
DELETE  /api/ai/tools/:slug
```

### Data Export and Import

Users can export their personal AI tools in:

- JSON
- CSV
- XML

The API returns the exported content in the HTTP response. With `curl`, the response can be saved into a local file using `-o`.

Users can import multiple tools in one request. The backend validates imported items, reports invalid items, handles duplicates, and supports partial success.

Routes:

```txt
GET     /api/ai/tools/export?format=json
GET     /api/ai/tools/export?format=csv
GET     /api/ai/tools/export?format=xml
POST    /api/ai/tools/import
```

### GDPR Compliance

The GDPR module allows logged-in users to request:

- A readable export of their personal data
- Account deletion

Confirmed account deletion removes the user account and related stored data, including API keys, personal AI tools, GDPR requests, LLM chats, and chat messages.

Both flows send a confirmation email to the logged-in user's email address. The user must confirm the operation through a secure token. Tokens expire, are stored in the database, and are deleted after use.

For local development and evaluation, the same confirmation email is also visible in Mailpit at `https://localhost:8025`. The email contains a confirmation link such as `https://localhost:8083/back/gdpr/confirm?token=...`.

If SMTP credentials are configured in `.env`, the email is sent through the configured SMTP provider. Mailpit still receives a local copy for testing.

For data export, the export button only sends this email. The readable JSON export is downloaded only after the user opens the confirmation link.

For account deletion, the delete button only sends this email. The account and related data are deleted only after the user opens the confirmation link.

Routes:

```txt
POST    /back/gdpr/export-request
POST    /back/gdpr/delete-request
GET     /back/gdpr/confirm?token=...
```

Mailpit is used locally to inspect confirmation emails during development and evaluation.

### Privacy Policy and Terms of Service

The project includes the legal documents required for the application:

```txt
PRIVACY_POLICY.md
PRIVACY_POLICY_FR.md
PRIVACY_POLICY_IT.md
TERMS_OF_SERVICE.md
TERMS_OF_SERVICE_FR.md
TERMS_OF_SERVICE_IT.md
```
These documents are also linked from the web application through two visible navigation links, so users can access the Privacy Policy and the Terms of Service directly from the interface.

### Session Management

The application uses a secure HTTP-only cookie named `sessionId` to keep users authenticated after login.

On login, the backend:

- verifies the submitted email and password
- generates a unique session identifier with `uuidv4()`
- signs a JWT containing the session identifier and authentication type
- stores the session identifier in the `User` table
- sends the signed JWT to the browser as a secure HTTP-only cookie

Protected backend routes verify the JWT cookie before accessing user data.

## Modules



The project must reach at least 14 points. Only fully functional modules demonstrated during evaluation should be claimed.

| Category | Module | Type | Points | Implementation | Main contributors |
| --- | --- | --- | --- | --- | --- |
| Web | Use a framework for both frontend and backend | Major | 2 | React/Vite frontend and Fastify backend with modular route managers | tgastelu, camerico, xlebecq |
| Web | Use an ORM for the database | Minor | 1 | Prisma schema, generated client and MariaDB relations, with added API and GDPR models | tgastelu, xlebecq |
| Web | Public API | Major | 2 | API key generation, hashed storage, invalidation on regeneration, rate limiting, docs and CRUD endpoints | xlebecq |
| Web | Advanced search functionality | Minor | 1 | Search bar, filters, sorting and pagination on the AI tools listing | tgastelu, camerico |
| Web | Custom design system | Minor | 1 | Reusable UI components, shared visual style, icons, cards, filters, selectors and navigation components | tgastelu, camerico |
| Data and Analytics | Data export and import functionality | Minor | 1 | JSON, CSV and XML export plus bulk JSON import with validation and partial success | xlebecq |
| Data and Analytics | GDPR compliance features | Minor | 1 | Personal data export and account deletion with email confirmation and expiring tokens | xlebecq |
| Cybersecurity | WAF/ModSecurity and HashiCorp Vault | Major | 2 | Nginx reverse proxy with ModSecurity and Vault-backed secret injection | tgastelu, team integration |
| Accessibility and Internationalization | Multiple languages | Minor | 1 | i18next setup with French, English and Italian resources and language selector | tgastelu, camerico |
| Accessibility and Internationalization | Additional browser support | Minor | 1 | Validation on Chrome and additional browsers during testing | team |
| User Management | OAuth 2.0 authentication | Minor | 1 | Google, Github and 42 OAuth routes with session cookie creation | tgastelu |
| Gaming and user experience | Complete web-based game | Major | 2 | Games page, Tic Tac Toe, quiz and prompt judge with backend game endpoints | lleichtn |
| AI | AI opponent in games | Major | 2 | Tic Tac Toe AI with difficulty levels and backend AI move endpoint | lleichtn |
| AI | LLM-powered user interaction | Major | 2 | AI advisor chat with stored conversations and external LLM API call | tgastelu, camerico |

Potential total: 20 points.

## Individual Contributions

### tgastelu

- Technical Lead / Architect responsibilities for backend structure and integration choices.
- Product vision and user flow decisions as Product Owner.
- Frontend integration around authentication entry points, OAuth flows and user-facing navigation.
- AI advisor feature work and integration with the application experience.
- Docker and deployment integration work with xlebecq.
- Challenge handled: keeping the application flow coherent across several independent modules and authentication paths.

### camerico

- Project coordination as Project Manager / Scrum Master.
- User-facing frontend pages and interface integration.
- Account creation, login-related UI, profile and settings pages.
- Participation in multi-language content and reusable UI work.
- Challenge handled: coordinating feature integration and keeping the interface consistent while multiple modules evolved.

### lleichtn

- Game feature implementation and game-related content.
- Tic Tac Toe, AI Quiz and Prompt Judge user experience.
- Game XP/progression logic and backend game endpoints.
- AI tools catalogue contribution, including search/filter-oriented user experience.
- Challenge handled: connecting interactive game UI, backend validation and user progression in a coherent workflow.

### xlebecq

- Public API implementation with API key generation, hashed key storage, rate limiting, documentation and CRUD endpoints.
- Data export/import in JSON, CSV and XML.
- GDPR export/delete workflows with expiring tokens and confirmation emails.
- Password hashing with per-user salts and secure session handling improvements.
- Docker, Nginx, Vault, WAF and Mailpit integration support.
- Challenge handled: coordinating secure backend flows across API authentication, Vault secrets, GDPR confirmation emails and containerized deployment.

## Public API Usage

### Access API Documentation

The local HTTPS certificate is self-signed, so `curl` examples use `-k`.

JSON documentation:
```bash
curl -k -s "https://localhost:8083/api"
```

Text documentation:
```bash
curl -k -s "https://localhost:8083/api/docs"
```

The web application also provides a button to open the text documentation.

### Generate an API Key

A logged-in user can generate an API key from the web application. The frontend calls the backend endpoint:

```txt
POST /back/api-key
```

The backend returns the raw API key once. It stores only the hashed value in the database.

When a new API key is generated, the previous keys for that user are deleted and become invalid.

### List Tools

Returns official AI tools and the authenticated user's personal tools.

```bash
curl -k -s \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools?limit=5&offset=0"
```
### Get One Tool

Looks up one official or personal tool by slug.

Route:
```txt
GET /api/ai/tools/:slug
```

```bash
curl -k -s \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools/chatgpt"
```

### Create a Personal Tool

Creates a personal tool linked to the owner of the API key. It does not create an official catalogue tool.

```bash
curl -k -s -X POST \
    -H "api-key: YOUR_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"slug":"my-tool","name":"My Tool","provider":"Custom","shortDescription":"Personal AI tool","categories":["demo"]}' \
    "https://localhost:8083/api/ai/tools"
```

### Update a Personal Tool

Updates only a personal tool owned by the API key user.

```bash
curl -k -s -X PUT \
    -H "api-key: YOUR_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"name":"Updated Tool","provider":"Updated Provider","shortDescription":"Updated tool","categories":["demo","updated"]}' \
    "https://localhost:8083/api/ai/tools/my-tool"
```

### Delete a Personal Tool

Soft deletes only a personal tool owned by the API key user.

```bash
curl -k -s -X DELETE \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools/my-tool"
```

### Export Personal Tools

Exports only the authenticated user's personal tools.

```bash
curl -k -s \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools/export?format=json" \
    -o tools-export.json
```

```bash
curl -k -s \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools/export?format=csv" \
    -o tools-export.csv
```

```bash
curl -k -s \
    -H "api-key: YOUR_API_KEY" \
    "https://localhost:8083/api/ai/tools/export?format=xml" \
    -o tools-export.xml
```

### Import Personal Tools

Imports personal tools for the owner of the API key.

```bash
curl -k -s -X POST \
    -H "api-key: YOUR_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"tools":[{"slug":"imported-tool-1","name":"Imported Tool 1","provider":"Custom","shortDescription":"First imported personal AI tool","categories":["demo"]},{"slug":"imported-tool-2","name":"Imported Tool 2","provider":"Custom","shortDescription":"Second imported personal AI tool","categories":["demo","test"]}]}' \
    "https://localhost:8083/api/ai/tools/import"
```

## Security

Implemented security features:

- HTTPS access through Nginx
- HTTP-only secure cookies
- User passwords are hashed with a unique random salt
- API keys stored as hashes
- Old API keys invalidated on regeneration
- Rate limiting on public API requests
- ModSecurity WAF
- Vault service for secrets management
- GDPR tokens with expiration

### Password Security

Form passwords are never stored in plain text. The backend hashes passwords with Node.js `crypto.scryptSync` and generates a unique random salt with `crypto.randomBytes` for each password.

The stored password format is `salt:hash`. During login, the backend reuses the stored salt to hash the submitted password and compares the result with the stored hash.

## Privacy and GDPR

GDPR features:

- Request personal data export
- Email confirmation for export
- Download readable JSON export
- Request account deletion
- Email confirmation for deletion
- Confirmed deletion of the user account and related stored data

The Privacy Policy and Terms of Service exist in the repository and are exposed in the app UI through accessible links.

## Resources

Official documentation and references:

- React official documentation
- Vite official documentation
- Fastify official documentation
- Prisma official documentation
- MariaDB official documentation
- Docker and Docker Compose official documentation
- Nginx official documentation
- ModSecurity official documentation
- OWASP Core Rule Set documentation
- HashiCorp Vault official documentation
- Nodemailer official documentation
- Google OAuth 2.0 official documentation
- GitHub OAuth Apps official documentation
- 42 API and OAuth documentation
- OWASP web security recommendations
- GDPR and privacy policy references

Additional web searches were used when needed to compare examples, understand integration issues, and debug errors, while keeping the official documentation as the main reference.

### AI Usage

AI tools were used with a pedagogical goal: to help the team understand concepts, compare possible solutions, and improve the quality of explanations and tests. They were used as support, not as a replacement for implementation or project ownership.

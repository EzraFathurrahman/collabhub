# CollabHub 🚀

An internal office platform for discovering and joining collaborative side projects. Features AI-powered project matching and auto-tagging to enhance discoverability and user experience.

![CollabHub](https://img.shields.io/badge/Go-1.21+-00ADD8?style=flat-square&logo=go)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat-square&logo=postgresql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)

## ✨ Features

- **📝 Post Projects** - Share your project ideas anonymously or with your real name
- **🔍 Browse Timeline** - Discover active projects with powerful filters
- **🤖 AI-Powered Matching** - Get similar project recommendations using vector embeddings
- **🏷️ Smart Tag Suggestions** - AI suggests relevant tech stack tags as you type
- **🤝 Join Projects** - Submit join requests through a mini-form flow
- **📊 Personal Dashboard** - Manage your active and expired posts
- **⏰ Auto-Expiry** - Posts automatically expire after 30 days

## 🏗️ Tech Stack

### Backend
- **Language**: Go 1.21+
- **Framework**: Chi Router
- **Database**: PostgreSQL 15+ with pgvector
- **Auth**: JWT tokens
- **AI**: Google Gemini API

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **State**: React Query + Context API
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod

## 🚀 Quick Start

### Prerequisites
- Go 1.21+
- Node.js 18+
- PostgreSQL 15+ with pgvector extension
- Docker (optional)

### Using Docker Compose (Recommended)

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd CollabKuy
   ```

2. Create environment file:
   ```bash
   cp collabhub-backend/.env.example collabhub-backend/.env
   ```

3. Add your Gemini API key to `.env`:
   ```
   GEMINI_API_KEY=your-api-key-here
   ```

4. Start all services:
   ```bash
   docker-compose up -d
   ```

5. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080

### Manual Setup

#### Backend

1. Navigate to backend directory:
   ```bash
   cd collabhub-backend
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Install dependencies and run:
   ```bash
   go mod download
   go run ./cmd/api
   ```

#### Frontend

1. Navigate to frontend directory:
   ```bash
   cd collabhub-frontend
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

3. Install dependencies and run:
   ```bash
   npm install
   npm run dev
   ```

## 📁 Project Structure

```
CollabKuy/
├── collabhub-backend/
│   ├── cmd/api/           # Application entry point
│   ├── internal/
│   │   ├── config/        # Configuration management
│   │   ├── database/      # Database connection & migrations
│   │   ├── models/        # Data models
│   │   ├── repository/    # Data access layer
│   │   ├── service/       # Business logic
│   │   ├── handler/       # HTTP handlers
│   │   ├── middleware/    # HTTP middleware
│   │   └── utils/         # Utility functions
│   └── pkg/gemini/        # Gemini API client
│
├── collabhub-frontend/
│   └── src/
│       ├── api/           # API client functions
│       ├── components/    # React components
│       ├── contexts/      # React contexts
│       ├── hooks/         # Custom hooks
│       ├── pages/         # Page components
│       ├── types/         # TypeScript types
│       └── utils/         # Utility functions
│
└── docker-compose.yml
```

## 🔑 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login user |
| POST | `/api/v1/auth/refresh` | Refresh JWT token |
| GET | `/api/v1/auth/me` | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/posts` | List posts with filters |
| GET | `/api/v1/posts/:id` | Get post details |
| POST | `/api/v1/posts` | Create new post |
| PUT | `/api/v1/posts/:id` | Update post |
| DELETE | `/api/v1/posts/:id` | Delete post |
| POST | `/api/v1/posts/:id/revive` | Revive expired post |
| GET | `/api/v1/posts/:id/similar` | Get similar posts (AI) |

### Tags
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tags` | List all tags |
| POST | `/api/v1/tags/suggest` | Get AI tag suggestions |

### Submissions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/posts/:id/submissions` | Submit join request |
| GET | `/api/v1/posts/:id/submissions` | List submissions (owner only) |

## 🤖 AI Features

### Smart Project Matching
Uses Gemini's `text-embedding-004` model to generate 768-dimensional vector embeddings for each post. Similar projects are found using cosine similarity with pgvector.

### Auto-Tag Suggestions
As you type your project description, Gemini analyzes it and suggests relevant tech stack tags. This improves discoverability and saves time.

## 🔒 Getting Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key to your `.env` file

**Free Tier Limits:**
- 60 requests per minute
- 1500 requests per day

## 🛡️ Security

- Password hashing with bcrypt
- JWT authentication with expiry
- CORS protection
- Input validation
- SQL injection prevention (parameterized queries)
- XSS protection

## 📝 License

MIT License - feel free to use this project for your own internal tools!

---

Built with ❤️ for collaborative teams

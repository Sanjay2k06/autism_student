# Brain-Behavior Smart Learning System for Autism Children

A production-grade full-stack AI web application designed to detect emotion, attention, and behavior patterns of autistic children during learning sessions and adapt teaching methods accordingly.

## 🎯 Project Overview

This system combines cutting-edge AI technology with an elegant, premium user interface to create an intelligent learning platform specifically designed for children with autism spectrum disorder. The system monitors emotional states and attention levels in real-time, providing teachers and parents with actionable insights for adaptive learning.

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Advanced animations
- **Recharts** - Data visualization
- **Zustand** - State management
- **Axios** - HTTP client

**Backend:**
- **Python FastAPI** - Modern async web framework
- **SQLAlchemy** - ORM for database management
- **PostgreSQL** - Relational database
- **Uvicorn** - ASGI server

**AI/ML:**
- **TensorFlow** - Deep learning framework
- **PyTorch** - Alternative neural network library
- **OpenCV** - Computer vision processing
- **MediaPipe** - Face detection and landmarks
- **scikit-learn** - Machine learning utilities

**Deployment:**
- **Docker** - Containerization
- **Docker Compose** - Container orchestration
- **PostgreSQL** - Production database

## 📁 Project Structure

```
autism_student/
├── frontend/                    # Next.js React application
│   ├── app/                    # App Router pages
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   ├── auth/               # Authentication pages
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   └── dashboard/          # Dashboard pages
│   │       ├── page.tsx        # Main dashboard
│   │       └── reports/        # Reports and analytics
│   ├── components/             # Reusable React components
│   │   ├── SplashScreen.tsx
│   │   ├── Header.tsx
│   │   ├── HeroSection.tsx
│   │   ├── EmotionCamera.tsx
│   │   ├── ReportsChart.tsx
│   │   ├── FocusMeter.tsx
│   │   ├── EmotionGraph.tsx
│   │   └── index.ts
│   ├── lib/                    # Utility functions
│   │   ├── api-client.ts       # API client with Axios
│   │   └── utils.ts
│   ├── styles/                 # Global styles
│   │   └── globals.css
│   ├── stores/                 # Zustand state stores
│   │   └── index.ts
│   ├── types/                  # TypeScript type definitions
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── next.config.js
│   └── .env.local
│
├── backend/                     # Python FastAPI application
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI app entry point
│   │   ├── config.py           # Configuration settings
│   │   ├── routers/            # API route handlers
│   │   │   ├── auth.py        # Authentication endpoints
│   │   │   ├── emotion.py      # Emotion detection endpoints
│   │   │   ├── attention.py    # Attention tracking endpoints
│   │   │   ├── learning.py     # Learning session endpoints
│   │   │   ├── reports.py      # Report generation endpoints
│   │   │   └── __init__.py
│   │   ├── services/           # Business logic services
│   │   │   └── emotion_service.py
│   │   ├── models/             # Pydantic request/response models
│   │   │   └── schemas.py
│   │   ├── database/           # Database configuration
│   │   │   ├── postgres.py     # SQLAlchemy setup
│   │   │   ├── schemas.py      # SQLAlchemy ORM models
│   │   │   └── __init__.py
│   │   ├── ai_modules/         # AI/ML models
│   │   │   ├── emotion_model.py      # Emotion detection
│   │   │   ├── attention_model.py    # Attention tracking
│   │   │   ├── behavior_engine.py    # AI decision engine
│   │   │   └── __init__.py
│   │   ├── utils/              # Utility functions
│   │   │   ├── security.py     # JWT and password utilities
│   │   │   └── __init__.py
│   │   └── __init__.py
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile              # Docker configuration
│   └── .env.example            # Environment variables template
│
├── docker-compose.yml          # Docker Compose orchestration
├── docs/                       # Documentation
└── README.md                   # Project documentation
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm/yarn
- **Python** 3.11+
- **Docker** and **Docker Compose**
- **PostgreSQL** (or use Docker)
- **Git**

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run migrations (if needed):**
   ```bash
   # Database tables are created automatically when the app starts
   ```

6. **Start the server:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

   The API will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/api/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Setup environment variables:**
   ```bash
   # .env.local is already configured
   # Update NEXT_PUBLIC_API_URL if backend is on different host
   ```

4. **Start development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The app will be available at `http://localhost:3000`

### Docker Deployment

To run both services with Docker:

1. **Build and start containers:**
   ```bash
   docker-compose up --build
   ```

2. **Services will be available at:**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:8000`
   - PostgreSQL: `localhost:5432`

## 🎨 Design System

### Color Palette

- **Primary (Deep Forest Green):**
  - Dark: `#061A17`
  - Darker: `#0B1F1C`
  - Darkest: `#02110F`

- **Accent (Gold):**
  - Primary: `#C8A97E`
  - Light: `#D4B483`
  - Soft: `#E8D7B7`

- **Text:**
  - Primary: `#F5E6C8`
  - Secondary: `#BFA88C`

### Typography

- **Headings:** Playfair Display (serif)
- **Body:** Inter (sans-serif)

### UI Components

- Glassmorphism panels with blur effects
- Gold-outlined cards
- Smooth animations with Framer Motion
- Radial gold background patterns
- Glowing effects on interactive elements

## 🧠 AI Features

### Emotion Detection

Detects 6 emotions:
- 😊 Happy
- 😢 Sad
- 😠 Angry
- 😐 Neutral
- 😕 Confused
- 😲 Surprised

**Technology:** CNN with face detection (OpenCV/MediaPipe)

### Attention Tracking

Monitors 4 attention states:
- 👀 Focused
- 🤔 Distracted
- 🙈 Looking Away
- 😴 Fatigued

**Technology:** Eye-gaze and head-pose estimation

### AI Decision Engine

Rules-based recommendations:
- Adjusts content difficulty based on emotion and attention
- Suggests breaks when student is frustrated
- Provides focus exercises when student is distracted
- Continues lesson when student is engaged

## 📊 API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user
- `POST /auth/refresh` - Refresh token

### Emotion Detection
- `POST /emotion/detect` - Detect emotion from frame
- `GET /emotion/timeline/{child_id}` - Get emotion history
- `GET /emotion/statistics/{child_id}` - Get emotion statistics

### Attention Tracking
- `POST /attention/detect` - Detect attention level
- `GET /attention/score/{child_id}` - Get attention score
- `GET /attention/timeline/{child_id}` - Get attention history

### Learning Sessions
- `POST /learning/sessions` - Create session
- `GET /learning/sessions/{session_id}` - Get session details
- `PUT /learning/sessions/{session_id}/end` - End session
- `GET /learning/sessions/child/{child_id}` - Get child's sessions

### Reports
- `GET /reports/session/{session_id}` - Get session report
- `GET /reports/child/{child_id}/weekly` - Weekly report
- `GET /reports/child/{child_id}/monthly` - Monthly report

## 🔐 Security

- **JWT Authentication** with token refresh
- **Password Hashing** using bcrypt
- **CORS** protection
- **Rate Limiting** ready
- **Environment Variables** for sensitive data
- **Input Validation** using Pydantic

## 📈 Pages Overview

### Frontend Pages

1. **Landing Page** (`/`)
   - Hero section with CTA
   - Features showcase
   - Technology stack
   - Call to action

2. **Authentication** (`/auth/login`, `/auth/signup`)
   - User registration
   - Login with email/password
   - Role selection (Teacher, Parent, Admin)

3. **Dashboard** (`/dashboard`)
   - Real-time emotion detection
   - Webcam feed
   - Live emotion visualization
   - Focus meter

4. **Reports** (`/dashboard/reports`)
   - Weekly/monthly analytics
   - Emotion distribution charts
   - Attention score metrics
   - Progress tracking

5. **Splash Screen**
   - 3-second premium loading animation
   - Animated neural network visualization
   - Glowing effects

## 🧪 Testing

### Backend Tests
```bash
# Run pytest
pytest app/tests/
```

### Frontend Tests
```bash
# Run Jest tests
npm run test
```

## 📦 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect Vercel to repository
3. Set environment variables
4. Deploy automatically on push

### Backend (Docker on AWS/GCP)
1. Build Docker image
2. Push to container registry
3. Deploy to cloud service (EC2, App Engine, etc.)
4. Configure PostgreSQL (RDS, Cloud SQL, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Team

**Developer:** Full-Stack AI/ML Engineer

## 📞 Support

For support, email support@autismlearning.com or open an issue in the repository.

## 🙏 Acknowledgments

- Built with passion for autism education
- Inspired by latest research in emotion AI
- Designed for special education professionals

---

**Made with ❤️ for Autism Learning**
#   a u t i s m _ s t u d e n t  
 
# 🏗️ System Architecture Documentation

## Executive Summary

The Brain-Behavior Smart Learning System is a production-grade full-stack web application that combines Advanced AI/ML with an elegant user interface to provide intelligent learning experiences for children with autism spectrum disorder.

The system architecture follows clean architecture principles with clear separation of concerns, microservices-ready design, and enterprise-grade security measures.

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Browser / Desktop App                                   │   │
│  │  (Next.js 14 + React + TypeScript + TailwindCSS)        │   │
│  └─────────────────────────────┬──────────────────────────┘   │
└─────────────────────────────────┼──────────────────────────────┘
                                  │
                    HTTP/HTTPS (REST API)
                                  │
┌─────────────────────────────────┼──────────────────────────────┐
│                          API LAYER                              │
│  ┌──────────────────────────────┴──────────────────────────┐   │
│  │  FastAPI Server (Port 8000)                            │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │  Routers:                                      │   │   │
│  │  │  - Auth Router (JWT, Register, Login)         │   │   │
│  │  │  - Emotion Router (Detection, Timeline)       │   │   │
│  │  │  - Attention Router (Tracking, Scoring)       │   │   │
│  │  │  - Learning Router (Sessions, Management)     │   │   │
│  │  │  - Reports Router (Analytics, Export)         │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────┬──────────────────────────┘   │
└─────────────────────────────────┼──────────────────────────────┘
                                  │
        ┌───────────────────────────┴─────────────────────────┐
        │                                                       │
┌───────┴──────────┐                              ┌────────────┴──────────┐
│   BUSINESS LOGIC │                              │    AI/ML LAYER        │
│   LAYER          │                              │                       │
│ ┌──────────────┐ │                              │ ┌──────────────────┐ │
│ │ Services:    │ │                              │ │ Emotion Detector │ │
│ │ - Emotion    │ │                              │ │ - Face detection │ │
│ │ - Attention  │ │                              │ │ - CNN classifier │ │
│ │ - Behavior   │ │                              │ │ - Confidence     │ │
│ │ - Reports    │ │                              │ │   scoring        │ │
│ └──────────────┘ │                              │ └──────────────────┘ │
│                  │                              │ ┌──────────────────┐ │
│                  │                              │ │ Attention        │ │
│                  │                              │ │ Detector         │ │
│                  │                              │ │ - Eye tracking   │ │
│                  │                              │ │ - Head pose      │ │
│                  │                              │ │ - Focus scoring  │ │
│                  │                              │ └──────────────────┘ │
│                  │                              │ ┌──────────────────┐ │
│                  │                              │ │ Behavior Engine  │ │
│                  │                              │ │ - Rule-based AI  │ │
│                  │                              │ │ - Recommendations│ │
│                  │                              │ │ - Decisions      │ │
│                  │                              │ └──────────────────┘ │
└─────────────────┘                              └──────────────────────┘
        │                                                 │
        └───────────────────────┬──────────────────────────┘
                                │
┌───────────────────────────────┼──────────────────────────────┐
│                  DATA PERSISTENCE LAYER                       │
│  ┌──────────────────────────────┬──────────────────────────┐  │
│  │  PostgreSQL Database          │    File Storage          │  │
│  │  ┌────────────────────────┐  │  ┌─────────────────────┐ │  │
│  │  │ Tables:                │  │  │ - Model weights     │ │  │
│  │  │ - Users                │  │  │ - Training data     │ │  │
│  │  │ - Children             │  │  │ - Cached frames     │ │  │
│  │  │ - Sessions             │  │  │ - Export files      │ │  │
│  │  │ - EmotionLogs          │  │  └─────────────────────┘ │  │
│  │  │ - AttentionLogs        │  │                           │  │
│  │  │ - Reports              │  │                           │  │
│  │  │ - Recommendations      │  │                           │  │
│  │  └────────────────────────┘  │                           │  │
│  └──────────────────────────────┴──────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Technology Stack

```
Next.js 14 (App Router)
    ├── React 18 (UI Components)
    ├── TypeScript (Type Safety)
    ├── TailwindCSS (Styling)
    ├── Framer Motion (Animations)
    ├── Recharts (Visualization)
    ├── Zustand (State Management)
    └── Axios (HTTP Client)
```

### Frontend Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout with header/footer
│   ├── page.tsx                # Landing page (/)
│   ├── auth/
│   │   ├── login/page.tsx      # Login page
│   │   └── signup/page.tsx     # Signup page
│   └── dashboard/
│       ├── page.tsx            # Main dashboard
│       └── reports/page.tsx    # Reports page
├── components/
│   ├── SplashScreen.tsx        # 3-second loading animation
│   ├── Header.tsx              # Navigation header
│   ├── HeroSection.tsx         # Landing page hero
│   ├── EmotionCamera.tsx       # Webcam + emotion detection UI
│   ├── EmotionGraph.tsx        # Emotion timeline visualization
│   ├── FocusMeter.tsx          # Attention level circular meter
│   ├── ReportsChart.tsx        # Recharts wrapper for graphs
│   └── index.ts                # Component exports
├── lib/
│   ├── api-client.ts           # Axios instance + API methods
│   └── utils.ts                # Helper functions
├── stores/
│   └── index.ts                # Zustand state stores
├── styles/
│   └── globals.css             # Global Tailwind + custom CSS
├── types/
│   └── index.ts                # TypeScript interfaces
└── Configuration Files
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── next.config.js
    └── .env.local
```

### State Management (Zustand)

```typescript
// Multiple independent stores for separation of concerns

useAuthStore:
    - user: User | null
    - token: string | null
    - setUser(user)
    - setToken(token)
    - logout()

useSessionStore:
    - currentSession: LearningSession | null
    - sessions: LearningSession[]
    - setCurrentSession(session)
    - setSessions(sessions)

useChildStore:
    - selectedChild: Child | null
    - children: Child[]
    - setSelectedChild(child)
    - setChildren(children)
```

### API Client Architecture

```typescript
class ApiClient {
    - token management
    - Axios interceptors for auth
    - Automatic token refresh
    - Error handling
    - Request/response transformation
    
    Methods:
    - signup, login, getMe, refresh
    - detectEmotion, getEmotionTimeline, getEmotionStats
    - detectAttention, getAttentionScore, getAttentionTimeline
    - createSession, getSession, endSession, getChildSessions
    - getSessionReport, getWeeklyReport, getMonthlyReport
}
```

## Backend Architecture

### Technology Stack

```
Python 3.11+
    ├── FastAPI (Web Framework)
    ├── SQLAlchemy (ORM)
    ├── Pydantic (Validation)
    ├── Python-Jose (JWT)
    ├── Passlib (Password Hashing)
    └── Dependencies (see requirements.txt)
```

### API Layer Structure

```
app/routers/
├── auth.py                  # 5 endpoints
│   ├── POST /auth/signup
│   ├── POST /auth/login
│   ├── GET /auth/me
│   ├── POST /auth/refresh
│   └── GET /
├── emotion.py               # 3 endpoints
│   ├── POST /emotion/detect
│   ├── GET /emotion/timeline/{child_id}
│   └── GET /emotion/statistics/{child_id}
├── attention.py             # 3 endpoints
│   ├── POST /attention/detect
│   ├── GET /attention/score/{child_id}
│   └── GET /attention/timeline/{child_id}
├── learning.py              # 4 endpoints
│   ├── POST /learning/sessions
│   ├── GET /learning/sessions/{session_id}
│   ├── PUT /learning/sessions/{session_id}/end
│   └── GET /learning/sessions/child/{child_id}
└── reports.py               # 4 endpoints
    ├── GET /reports/session/{session_id}
    ├── GET /reports/child/{child_id}/weekly
    ├── GET /reports/child/{child_id}/monthly
    └── GET /reports/child/{child_id}/all
```

### Business Logic Layer (Services)

```
app/services/emotion_service.py

Services:
├── EmotionService
│   ├── process_emotion_frame()
│   ├── get_emotion_timeline()
│   └── get_emotion_statistics()
├── AttentionService
│   ├── process_attention_frame()
│   ├── get_attention_score()
│   └── get_attention_timeline()
└── BehaviorAnalysisService
    └── analyze_session()
```

### AI/ML Module Architecture

```
app/ai_modules/

├── emotion_model.py
│   └── EmotionDetector
│       ├── detect_faces()          # OpenCV cascade
│       ├── preprocess_face()       # Resize + normalize
│       ├── predict_emotion()       # CNN inference
│       └── decode_base64_image()   # Input processing
│
├── attention_model.py
│   └── AttentionDetector
│       ├── detect_eyes()           # Eye detection
│       ├── estimate_head_pose()    # Pose calculation
│       ├── predict_attention()     # Attention level
│       └── decode_base64_image()   # Input processing
│
└── behavior_engine.py
    └── BehaviorEngine
        ├── analyze_session_patterns()  # Statistics
        ├── generate_recommendation()   # Rule-based AI
        ├── calculate_learning_difficulty()  # Adaptive
        └── _calculate_recommendation_confidence()
```

### Database Schema

```
Users Table
├── id: INTEGER PRIMARY KEY
├── email: VARCHAR UNIQUE
├── hashed_password: VARCHAR
├── full_name: VARCHAR
├── role: ENUM (admin, teacher, parent)
├── is_active: BOOLEAN
├── created_at: TIMESTAMP
└── updated_at: TIMESTAMP

Children Table
├── id: INTEGER PRIMARY KEY
├── name: VARCHAR
├── age: INTEGER
├── teacher_id: INTEGER FK → Users
├── special_needs: VARCHAR
├── profile_data: JSON
└── created_at: TIMESTAMP

LearningSession Table
├── id: INTEGER PRIMARY KEY
├── child_id: INTEGER FK → Children
├── creator_id: INTEGER FK → Users
├── title: VARCHAR
├── content: TEXT
├── duration_minutes: INTEGER
├── engagement_score: FLOAT
├── started_at: TIMESTAMP
└── ended_at: TIMESTAMP

EmotionLog Table
├── id: INTEGER PRIMARY KEY
├── child_id: INTEGER FK → Children
├── session_id: INTEGER FK → LearningSession
├── emotion: ENUM
├── confidence: FLOAT
├── timestamp: TIMESTAMP
└── frame_data: JSON

AttentionLog Table
├── id: INTEGER PRIMARY KEY
├── child_id: INTEGER FK → Children
├── session_id: INTEGER FK → LearningSession
├── attention_level: ENUM
├── eye_gaze_x: FLOAT
├── eye_gaze_y: FLOAT
├── head_pose_yaw: FLOAT
├── head_pose_pitch: FLOAT
└── timestamp: TIMESTAMP

Report Table
├── id: INTEGER PRIMARY KEY
├── child_id: INTEGER FK → Children
├── report_type: VARCHAR
├── data: JSON
└── generated_at: TIMESTAMP

Recommendation Table
├── id: INTEGER PRIMARY KEY
├── child_id: INTEGER FK → Children
├── session_id: INTEGER FK → LearningSession
├── recommendation_type: VARCHAR
├── content: TEXT
└── created_at: TIMESTAMP
```

## Data Flow

### Emotion Detection Flow

```
User Camera Stream
        ↓
Frame Capture (500ms interval)
        ↓
Base64 Encoding
        ↓
API Request → POST /emotion/detect
        ↓
EmotionService.process_emotion_frame()
        ↓
EmotionDetector.predict_emotion()
        ├── Face Detection (OpenCV)
        ├── Face Preprocessing
        └── CNN Inference
        ↓
EmotionLog Database Insert
        ↓
API Response: {emotion, confidence}
        ↓
Frontend Update UI
        ↓
Store in Zustand (emotionLogs array)
        ↓
Rechart Visualization
```

### Session Analysis Flow

```
Session Ends
        ↓
User clicks "End Session"
        ↓
API Request → PUT /learning/sessions/{id}/end
        ↓
BehaviorAnalysisService.analyze_session()
        ├── Get All EmotionLogs
        ├── Get All AttentionLogs
        ├── BehaviorEngine.analyze_patterns()
        │   ├── Calculate emotion distribution
        │   ├── Calculate attention distribution
        │   └── Calculate engagement score
        └── BehaviorEngine.generate_recommendation()
            ├── Apply rules
            ├── Create recommendations
            └── Calculate confidence
        ↓
API Response with Analysis
        ↓
Store in Report Table
        ↓
Frontend Display Summary
```

## Security Architecture

### Authentication Flow

```
1. Signup
   - POST /auth/signup {email, password, full_name, role}
   - Validate input (Pydantic)
   - Hash password (bcrypt)
   - Create user in DB
   - Return UserResponse

2. Login
   - POST /auth/login {email, password}
   - Find user by email
   - Verify password
   - Create JWT token
   - Store token in localStorage (frontend)
   - Include in Authorization header (future requests)

3. Protected Endpoint
   - Request includes: Authorization: Bearer {token}
   - FastAPI dependency: Depends(oauth2_scheme)
   - Verify token (jose)
   - Get current user from claims
   - Process request for authenticated user

4. Refresh
   - POST /auth/refresh
   - Verify current token
   - Create new token
   - Return new token
```

### Security Measures

```
✓ JWT Authentication with HS256
✓ Bcrypt password hashing
✓ Secure password requirements (8+ chars)
✓ CORS protection (whitelist origins)
✓ Input validation (Pydantic)
✓ SQL injection prevention (SQLAlchemy ORM)
✓ Rate limiting ready (can add)
✓ Environment variable configuration
✓ HTTPS ready (production)
✓ Database role separation
```

## Deployment Architecture

### Docker Setup

```
docker-compose.yml
├── postgres (PostgreSQL 15)
│   ├── Port: 5432
│   ├── Volumes: postgres_data
│   └── Healthcheck: pg_isready
├── backend (FastAPI)
│   ├── Build: ./backend/Dockerfile
│   ├── Port: 8000
│   ├── Depends on: postgres
│   ├── Environment: DATABASE_URL
│   └── Healthcheck: /health endpoint
└── frontend (Next.js)
    ├── Port: 3000
    ├── Build: Standard npm dev server
    └── Environment: NEXT_PUBLIC_API_URL
```

### Production Deployment

```
Frontend (Vercel)
├── Git integration
├── Automatic deployments
├── Environment variables
├── Auto-scaling
└── CDN + caching

Backend (Docker + Cloud)
├── Build Docker image
├── Push to registry
├── Deploy to cloud (AWS/GCP/Azure)
├── Environment management
└── Database (Managed PostgreSQL)

Monitoring
├── Application logs
├── Error tracking
├── Performance monitoring
└── Uptime monitoring
```

## Performance Considerations

### Frontend Optimization

```
✓ Next.js automatic code splitting
✓ Image optimization with next/image
✓ CSS minification (Tailwind)
✓ Component lazy loading with Suspense
✓ State normalization (Zustand)
✓ Request deduplication (Axios)
✓ Caching strategies
✓ PWA support (can add)
```

### Backend Optimization

```
✓ Async FastAPI endpoints
✓ Database connection pooling
✓ Query optimization (SQLAlchemy)
✓ Caching strategies
✓ Request validation (Pydantic)
✓ Error handling
✓ Logging
✓ Rate limiting ready
```

### AI/ML Optimization

```
✓ Lazy model loading
✓ Batch processing ready
✓ GPU support compatible
✓ Model quantization ready
✓ Inference optimization
✓ Frame buffering
```

## Scalability

### Current Single-Server Setup

```
- Suitable for: Small to medium institutions
- Concurrent users: 50-100
- Sessions: 20-30 simultaneous
- Bottleneck: Single FastAPI instance
```

### Scalability Path

```
Phase 1 (Current)
└── Single server with PostgreSQL

Phase 2 (Horizontal Scaling)
├── Load balancer
├── Multiple FastAPI instances
├── Dedicated PostgreSQL server
└── Redis caching

Phase 3 (Microservices)
├── Auth service
├── AI detection service
├── Analytics service
├── Notification service
└── Message queue (RabbitMQ/Kafka)

Phase 4 (Global Scale)
├── CDN for frontend
├── Multi-region deployment
├── Distributed caching
├── Read replicas
└── Sharding strategy
```

## Monitoring & Logging

### Application Monitoring

```
Frontend
├── Error tracking (Sentry)
├── Performance metrics (Google Analytics)
├── User behavior tracking
└── Console logs

Backend
├── Application logs (stdout)
├── Error logs (stderr)
├── Access logs (nginx/uvicorn)
├── Database query logging
└── API request tracing
```

### Health Checks

```
Frontend: 
└── Can ping API

Backend:
├── GET /health → {status: healthy}
├── Database connectivity
└── Model availability
```

---

## Architecture Summary

This architecture ensures:

✅ **Separation of Concerns**: Clear layers with distinct responsibilities
✅ **Scalability**: Ready for horizontal scaling
✅ **Security**: Multiple layers of protection
✅ **Maintainability**: Clean code with clear structure
✅ **Extensibility**: Easy to add new features
✅ **Performance**: Optimized for user experience
✅ **Reliability**: Error handling and logging
✅ **Monitoring**: Ready for production monitoring

The system is production-ready and can be deployed immediately with proper environment configuration.

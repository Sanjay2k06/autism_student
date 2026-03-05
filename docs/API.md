# 📖 API Documentation

Complete REST API reference for Brain-Behavior Smart Learning System.

## Base URL

```
http://localhost:8000
```

## Swagger Documentation

Interactive API docs available at:
```
http://localhost:8000/api/docs
```

## Authentication

All protected endpoints require JWT token in header:

```
Authorization: Bearer {access_token}
```

Token obtained from login endpoint, valid for 8 hours (480 minutes).

---

## Authentication Endpoints

### 1. Signup (Create Account)

**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "full_name": "John Doe",
  "role": "teacher"  // or "parent", "admin"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "John Doe",
  "role": "teacher",
  "is_active": true,
  "created_at": "2024-03-04T10:00:00Z"
}
```

**Error Responses:**
- `400`: Email already registered
- `422`: Validation error

---

### 2. Login

**Endpoint:** `POST /auth/login`

**Request Body:** (Form-encoded)
```
username=user@example.com&password=securepassword123
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "teacher",
    "is_active": true,
    "created_at": "2024-03-04T10:00:00Z"
  }
}
```

**Error Responses:**
- `401`: Invalid credentials
- `400`: User account inactive

---

### 3. Get Current User

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer {access_token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "John Doe",
  "role": "teacher",
  "is_active": true,
  "created_at": "2024-03-04T10:00:00Z"
}
```

**Error Responses:**
- `401`: Unauthorized (invalid/expired token)

---

### 4. Refresh Token

**Endpoint:** `POST /auth/refresh`

**Headers:**
```
Authorization: Bearer {access_token}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error Responses:**
- `401`: Unauthorized (invalid/expired token)

---

## Emotion Detection Endpoints

### 1. Detect Emotion

**Endpoint:** `POST /emotion/detect`

**Headers:**
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "frame_data": "iVBORw0KGgoAAAANSUhEUgAAAAEA...",  // Base64 encoded image
  "session_id": 1
}
```

**Response (200 OK):**
```json
{
  "emotion": "happy",
  "confidence": 0.87,
  "timestamp": "2024-03-04T10:15:30Z"
}
```

**Emotions Detected:**
- `happy`
- `sad`
- `angry`
- `neutral`
- `confused`
- `surprised`

**Error Responses:**
- `401`: Unauthorized
- `404`: Session not found
- `500`: Model inference error

---

### 2. Get Emotion Timeline

**Endpoint:** `GET /emotion/timeline/{child_id}`

**Query Parameters:**
```
session_id: integer (optional)
days: integer (default: 7)
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "emotion": "happy",
      "confidence": 0.87,
      "timestamp": "2024-03-04T10:15:30Z",
      "session_id": 1
    },
    {
      "emotion": "neutral",
      "confidence": 0.76,
      "timestamp": "2024-03-04T10:16:00Z",
      "session_id": 1
    }
  ]
}
```

---

### 3. Get Emotion Statistics

**Endpoint:** `GET /emotion/statistics/{child_id}`

**Query Parameters:**
```
days: integer (default: 7)
```

**Response (200 OK):**
```json
{
  "total_samples": 150,
  "emotion_counts": {
    "happy": 45,
    "neutral": 55,
    "confused": 30,
    "sad": 15,
    "angry": 5,
    "surprised": 0
  },
  "emotion_percentages": {
    "happy": 30.0,
    "neutral": 36.67,
    "confused": 20.0,
    "sad": 10.0,
    "angry": 3.33,
    "surprised": 0.0
  },
  "dominant_emotion": "neutral"
}
```

---

## Attention Tracking Endpoints

### 1. Detect Attention Level

**Endpoint:** `POST /attention/detect`

**Headers:**
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "frame_data": "iVBORw0KGgoAAAANSUhEUgAAAAEA...",  // Base64 encoded image
  "session_id": 1
}
```

**Response (200 OK):**
```json
{
  "attention_level": "focused",
  "eye_gaze_x": 0.52,
  "eye_gaze_y": 0.48,
  "head_pose_yaw": 5.2,
  "head_pose_pitch": -3.1,
  "timestamp": "2024-03-04T10:15:30Z"
}
```

**Attention Levels:**
- `focused` - Student is engaged
- `distracted` - Student is slightly off-focus
- `looking_away` - Student is not looking at screen
- `fatigued` - Student appears tired

---

### 2. Get Attention Score

**Endpoint:** `GET /attention/score/{child_id}`

**Query Parameters:**
```
session_id: integer (optional)
```

**Response (200 OK):**
```json
{
  "attention_score": 75.5
}
```

Score is percentage (0-100) of "focused" time.

---

### 3. Get Attention Timeline

**Endpoint:** `GET /attention/timeline/{child_id}`

**Query Parameters:**
```
session_id: integer (optional)
days: integer (default: 7)
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "attention_level": "focused",
      "eye_gaze_x": 0.52,
      "eye_gaze_y": 0.48,
      "head_pose_yaw": 5.2,
      "head_pose_pitch": -3.1,
      "timestamp": "2024-03-04T10:15:30Z",
      "session_id": 1
    }
  ]
}
```

---

## Learning Session Endpoints

### 1. Create Session

**Endpoint:** `POST /learning/sessions`

**Headers:**
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "child_id": 1,
  "title": "Math Lesson - Addition",
  "content": "<h1>Learn Addition</h1>...",
  "duration_minutes": 30
}
```

**Response (201 Created):**
```json
{
  "id": 5,
  "child_id": 1,
  "title": "Math Lesson - Addition",
  "content": "<h1>Learn Addition</h1>...",
  "duration_minutes": 30,
  "engagement_score": null,
  "started_at": "2024-03-04T10:00:00Z",
  "ended_at": null
}
```

---

### 2. Get Session Details

**Endpoint:** `GET /learning/sessions/{session_id}`

**Response (200 OK):**
```json
{
  "id": 5,
  "child_id": 1,
  "title": "Math Lesson - Addition",
  "content": "<h1>Learn Addition</h1>...",
  "duration_minutes": 30,
  "engagement_score": null,
  "started_at": "2024-03-04T10:00:00Z",
  "ended_at": null
}
```

---

### 3. End Session

**Endpoint:** `PUT /learning/sessions/{session_id}/end`

**Headers:**
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Query Parameters:**
```
engagement_score: float (default: 0.0, range: 0.0-100.0)
```

**Response (200 OK):**
```json
{
  "status": "success",
  "session": {
    "id": 5,
    "child_id": 1,
    "title": "Math Lesson - Addition",
    "duration_minutes": 30,
    "engagement_score": 82.5,
    "started_at": "2024-03-04T10:00:00Z",
    "ended_at": "2024-03-04T10:30:15Z"
  }
}
```

---

### 4. Get Child Sessions

**Endpoint:** `GET /learning/sessions/child/{child_id}`

**Query Parameters:**
```
skip: integer (default: 0, pagination)
limit: integer (default: 10, max results)
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 5,
      "child_id": 1,
      "title": "Math Lesson - Addition",
      "duration_minutes": 30,
      "engagement_score": 82.5,
      "started_at": "2024-03-04T10:00:00Z",
      "ended_at": "2024-03-04T10:30:15Z"
    }
  ],
  "count": 1
}
```

---

## Reports & Analytics Endpoints

### 1. Get Session Report

**Endpoint:** `GET /reports/session/{session_id}`

**Response (200 OK):**
```json
{
  "session_id": 5,
  "patterns": {
    "emotion_trend": "happy",
    "attention_trend": "focused",
    "engagement_score": 82.5,
    "emotion_distribution": {
      "happy": 45,
      "neutral": 55
    },
    "attention_distribution": {
      "focused": 120,
      "distracted": 25
    },
    "total_logs": {
      "emotion": 100,
      "attention": 145
    }
  },
  "recommendation": {
    "recommendation_type": "continue",
    "recommendations": [
      {
        "type": "continue",
        "priority": "medium",
        "action": "Continue current lesson",
        "reason": "Optimal learning state detected",
        "details": "Student is engaged and in good mood"
      }
    ],
    "confidence": 0.85
  },
  "session_duration": 30
}
```

---

### 2. Get Weekly Report

**Endpoint:** `GET /reports/child/{child_id}/weekly`

**Response (200 OK):**
```json
{
  "period": "weekly",
  "child_id": 1,
  "emotion_statistics": {
    "total_samples": 500,
    "emotion_counts": {
      "happy": 150,
      "neutral": 200,
      "confused": 100,
      "sad": 30,
      "angry": 15,
      "surprised": 5
    },
    "emotion_percentages": {
      "happy": 30.0,
      "neutral": 40.0,
      "confused": 20.0,
      "sad": 6.0,
      "angry": 3.0,
      "surprised": 1.0
    },
    "dominant_emotion": "neutral"
  },
  "attention_score": 78.5,
  "generated_at": "2024-03-04T10:30:00Z"
}
```

---

### 3. Get Monthly Report

**Endpoint:** `GET /reports/child/{child_id}/monthly`

**Response (200 OK):**
Same structure as weekly report but covering 30-day period.

---

### 4. Get All Reports

**Endpoint:** `GET /reports/child/{child_id}/all`

**Query Parameters:**
```
skip: integer (default: 0)
limit: integer (default: 10)
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "child_id": 1,
      "report_type": "weekly",
      "data": {...},
      "generated_at": "2024-03-04T10:30:00Z"
    }
  ],
  "count": 1
}
```

---

## Error Handling

All endpoints follow standard HTTP status codes:

```
200 OK - Request successful
201 Created - Resource created
400 Bad Request - Invalid request data
401 Unauthorized - Missing/invalid authentication
404 Not Found - Resource not found
422 Unprocessable Entity - Validation error
500 Internal Server Error - Server error
```

### Error Response Format

```json
{
  "detail": "Error description message"
}
```

---

## Rate Limiting

Currently not enforced but ready to implement. Future versions will have:
- 100 requests/minute per user
- 1000 requests/minute per IP
- Sliding window algorithm

---

## Pagination

For list endpoints:

```
GET /endpoint?skip=0&limit=10

skip: Number of items to skip
limit: Maximum items to return
```

Response includes pagination info in future versions.

---

## Data Types

### Emotion Enum
```
"happy" | "sad" | "angry" | "neutral" | "confused" | "surprised"
```

### Attention Enum
```
"focused" | "distracted" | "looking_away" | "fatigued"
```

### User Role Enum
```
"admin" | "teacher" | "parent"
```

---

## Example API Flow

### Complete Learning Session

```
1. User Login
   POST /auth/login
   ↓ Get access_token

2. Create Session
   POST /learning/sessions
   ↓ Create empty session

3. Detect Emotions (Multiple)
   POST /emotion/detect (every 500ms)
   ↓ Store emotion data

4. Track Attention (Multiple)
   POST /attention/detect (every 500ms)
   ↓ Store attention data

5. End Session
   PUT /learning/sessions/{id}/end
   ↓ Calculate engagement

6. Get Report
   GET /reports/session/{id}
   ↓ Detailed analysis & recommendations

7. Get Analytics
   GET /reports/child/{id}/weekly
   ↓ Overall progress
```

---

## API Testing Tools

### Recommended Tools
- **Swagger UI**: http://localhost:8000/api/docs
- **Postman**: Download and import API
- **cURL**: Command line testing
- **Insomnia**: REST client

### Example cURL Commands

```bash
# Signup
curl -X POST http://localhost:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123","full_name":"John","role":"teacher"}'

# Login
curl -X POST http://localhost:8000/auth/login \
  -d "username=user@example.com&password=pass123"

# Get current user
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:8000/auth/me
```

---

## Webhooks

Currently not implemented but planned for:
- Session completion notifications
- Behavior alerts
- Progress milestones

---

## Versioning

Current version: `v1.0.0`

Future versions will use URL versioning:
```
/api/v2/endpoint
/api/v3/endpoint
```

---

This API documentation is automatically generated from OpenAPI/Swagger specs. For live, interactive docs visit `/api/docs`.

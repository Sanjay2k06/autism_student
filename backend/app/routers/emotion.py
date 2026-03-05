from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request
from sqlalchemy.orm import Session
from app.database.postgres import get_db
from pydantic import BaseModel
from typing import List, Optional, Dict
import random
from datetime import datetime, timedelta

router = APIRouter(prefix="/emotion", tags=["emotion"])

class EmotionDetectionResponse(BaseModel):
    status: str = "ok"
    emotion: str
    confidence: float
    all_emotions: Dict[str, float] = {}
    timestamp: Optional[str] = None
    face_detected: bool = True

class EmotionDetectionRequest(BaseModel):
    frame_data: str
    session_id: Optional[int] = 0

class EmotionTimelineItem(BaseModel):
    timestamp: str
    emotion: str
    confidence: float
    session_id: Optional[int] = None

class SessionStartRequest(BaseModel):
    student_id: int

class EmotionSaveRequest(BaseModel):
    student_id: int
    session_id: Optional[int] = None
    emotion: str
    confidence: float
    timestamp: str

# Demo mode storage
demo_emotions = {}  # {child_id: [emotion records]}
demo_sessions = {}  # {session_id: metadata}
next_session_id = 1000

# Mock emotion detection for demo
emotions_list = ["happy", "sad", "angry", "neutral", "surprised", "confused", "calm", "excited"]
emotion_colors = {
    "happy": "#FFD700",
    "sad": "#4169E1",
    "angry": "#FF4500",
    "neutral": "#808080",
    "surprised": "#FFB6C1",
    "confused": "#DEB887",
    "calm": "#90EE90",
    "excited": "#FF69B4"
}


@router.post("/session/start")
async def start_emotion_session(
    request: SessionStartRequest,
    db: Session = Depends(get_db)
):
    """Create a new emotion tracking session"""
    global next_session_id
    
    try:
        # Try to create in database
        from app.database.schemas import EmotionSession
        
        new_session = EmotionSession(
            child_id=request.student_id,
            start_time=datetime.utcnow(),
            is_active=True
        )
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        
        return {
            "status": "ok",
            "session_id": new_session.id,
            "student_id": request.student_id,
            "message": "Session created successfully"
        }
    except Exception as e:
        # Demo fallback
        session_id = next_session_id
        next_session_id += 1
        
        demo_sessions[session_id] = {
            "student_id": request.student_id,
            "start_time": datetime.utcnow().isoformat(),
            "is_active": True
        }
        
        return {
            "status": "ok",
            "session_id": session_id,
            "student_id": request.student_id,
            "message": "Demo session created"
        }


@router.post("/save")
async def save_emotion(
    request: EmotionSaveRequest,
    db: Session = Depends(get_db)
):
    """Save a detected emotion to the database"""
    try:
        # Try to save to database
        from app.database.schemas import EmotionLog
        
        emotion_log = EmotionLog(
            child_id=request.student_id,
            session_id=request.session_id,
            emotion=request.emotion,
            confidence=request.confidence,
            timestamp=datetime.fromisoformat(request.timestamp.replace('Z', '+00:00'))
        )
        db.add(emotion_log)
        db.commit()
        
        return {
            "status": "ok",
            "message": "Emotion saved successfully",
            "emotion": request.emotion,
            "confidence": request.confidence
        }
    except Exception as e:
        # Demo fallback - store in memory
        student_id = request.student_id
        
        if student_id not in demo_emotions:
            demo_emotions[student_id] = []
        
        demo_emotions[student_id].append({
            "emotion": request.emotion,
            "confidence": request.confidence,
            "timestamp": request.timestamp,
            "session_id": request.session_id
        })
        
        return {
            "status": "ok",
            "message": "Emotion saved (demo mode)",
            "emotion": request.emotion,
            "confidence": request.confidence
        }


@router.post("/detect", response_model=EmotionDetectionResponse)
async def detect_emotion(
    http_request: Request,
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    """Detect emotion from frame using real AI models"""
    try:
        from app.services.emotion_service import EmotionService

        effective_session_id = 0
        frame_data = None

        if file is not None:
            image_bytes = await file.read()
            if not image_bytes:
                return EmotionDetectionResponse(
                    status="invalid_frame",
                    emotion="neutral",
                    confidence=0.0,
                    all_emotions={},
                    timestamp=datetime.utcnow().isoformat(),
                    face_detected=False
                )
            import base64
            frame_data = base64.b64encode(image_bytes).decode("utf-8")
        else:
            try:
                payload = await http_request.json()
                frame_data = payload.get("frame_data")
                effective_session_id = int(payload.get("session_id", 0) or 0)
            except Exception:
                return EmotionDetectionResponse(
                    status="invalid_frame",
                    emotion="neutral",
                    confidence=0.0,
                    all_emotions={},
                    timestamp=datetime.utcnow().isoformat(),
                    face_detected=False
                )

            if not frame_data:
                return EmotionDetectionResponse(
                    status="invalid_frame",
                    emotion="neutral",
                    confidence=0.0,
                    all_emotions={},
                    timestamp=datetime.utcnow().isoformat(),
                    face_detected=False
                )

        result = EmotionService.process_emotion_frame(
            frame_data,
            1,
            effective_session_id,
            db
        )
        
        # Store in demo storage for timeline
        if effective_session_id not in demo_emotions:
            demo_emotions[effective_session_id] = []
        demo_emotions[effective_session_id].append({
            "emotion": result['emotion'],
            "confidence": result['confidence'],
            "timestamp": datetime.utcnow().isoformat(),
            "session_id": effective_session_id,
            "face_detected": result.get('face_detected', False)
        })

        return EmotionDetectionResponse(
            status=result.get('status', 'ok'),
            emotion=result['emotion'],
            confidence=result['confidence'],
            all_emotions=result.get('all_emotions', {}),
            timestamp=datetime.utcnow().isoformat(),
            face_detected=result.get('face_detected', True)
        )
    except Exception as e:
        # Log error but don't return random data
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Error in emotion detection: {e}")
        
        # Return neutral emotion only if face not detected
        return EmotionDetectionResponse(
            status="invalid_frame",
            emotion="neutral",
            confidence=0.0,
            all_emotions={},
            timestamp=datetime.utcnow().isoformat(),
            face_detected=False
        )

@router.get("/timeline/{child_id}")
async def get_emotion_timeline(
    child_id: int,
    session_id: Optional[int] = None,
    days: int = 7,
    db: Session = Depends(get_db)
):
    """Get emotion timeline for child"""
    try:
        # Demo mode: Generate sample timeline
        timeline = []
        now = datetime.utcnow()
        
        for i in range(min(10, days * 3)):  # ~3 emotions per day
            emotion = random.choice(emotions_list)
            timestamp = now - timedelta(hours=i)
            timeline.append({
                "timestamp": timestamp.isoformat(),
                "emotion": emotion,
                "confidence": random.uniform(0.65, 0.95),
                "session_id": session_id or (child_id * 100 + i)
            })
        
        return {
            "data": timeline,
            "total": len(timeline)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/statistics/{child_id}")
async def get_emotion_stats(
    child_id: int,
    days: int = 7,
    db: Session = Depends(get_db)
):
    """Get emotion statistics for child"""
    try:
        # Demo mode: Generate emotion stats
        stats = {
            "total_detections": random.randint(25, 100),
            "emotion_breakdown": {emotion: random.randint(1, 15) for emotion in emotions_list},
            "dominant_emotion": random.choice(emotions_list),
            "avg_confidence": round(random.uniform(0.70, 0.95), 2),
            "positive_ratio": round(random.uniform(0.5, 0.9), 2),
            "days_analyzed": days,
            "trend": "improving" if random.random() > 0.5 else "stable"
        }
        
        # Normalize emotion breakdown to sum to total_detections
        total = stats["total_detections"]
        breakdown = stats["emotion_breakdown"]
        sum_vals = sum(breakdown.values())
        for emotion in breakdown:
            breakdown[emotion] = round(breakdown[emotion] * total / sum_vals)
        
        return stats
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/emotions")
async def get_all_emotions():
    """Get list of all emotions and their colors"""
    return {
        "emotions": emotions_list,
        "colors": emotion_colors,
        "count": len(emotions_list)
    }


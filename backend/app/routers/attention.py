from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.postgres import get_db
from app.models.schemas import AttentionDetectionRequest, AttentionDetectionResponse
from app.services.emotion_service import AttentionService

router = APIRouter(prefix="/attention", tags=["attention"])

@router.post("/detect", response_model=AttentionDetectionResponse)
async def detect_attention(
    request: AttentionDetectionRequest,
    db: Session = Depends(get_db)
):
    """Detect attention level from frame"""
    try:
        result = AttentionService.process_attention_frame(
            request.frame_data,
            request.session_id,
            db
        )
        
        return AttentionDetectionResponse(
            attention_level=result['attention_level'],
            eye_gaze_x=result['eye_gaze_x'],
            eye_gaze_y=result['eye_gaze_y'],
            head_pose_yaw=result['head_pose_yaw'],
            head_pose_pitch=result['head_pose_pitch'],
            timestamp=None
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/score/{child_id}")
async def get_attention_score(
    child_id: int,
    session_id: int = None,
    db: Session = Depends(get_db)
):
    """Get attention/focus score for child"""
    try:
        score = AttentionService.get_attention_score(child_id, session_id, db)
        return {'attention_score': score}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/timeline/{child_id}")
async def get_attention_timeline(
    child_id: int,
    session_id: int = None,
    days: int = 7,
    db: Session = Depends(get_db)
):
    """Get attention timeline for child"""
    try:
        timeline = AttentionService.get_attention_timeline(
            child_id,
            session_id,
            days,
            db
        )
        return {'data': timeline}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

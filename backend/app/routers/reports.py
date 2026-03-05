from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.postgres import get_db
from app.database.schemas import Report, Child
from app.models.schemas import ReportResponse
from app.services.emotion_service import BehaviorAnalysisService, EmotionService, AttentionService
from datetime import datetime
import json

router = APIRouter(prefix="/reports", tags=["reports"])


def build_demo_report(child_id: int, period: str):
    return {
        'period': period,
        'child_id': child_id,
        'emotion_statistics': {
            'total_samples': 0,
            'emotion_counts': {},
            'emotion_percentages': {},
            'dominant_emotion': 'neutral'
        },
        'attention_score': 0.0,
        'generated_at': datetime.utcnow().isoformat(),
        'mode': 'demo'
    }

@router.get("/session/{session_id}")
async def get_session_report(
    session_id: int,
    db: Session = Depends(get_db)
):
    """Generate report for learning session"""
    try:
        analysis = BehaviorAnalysisService.analyze_session(session_id, db)
        return analysis
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/child/{child_id}/weekly")
async def get_weekly_report(
    child_id: int,
    db: Session = Depends(get_db)
):
    """Get weekly report for child"""
    try:
        emotion_stats = EmotionService.get_emotion_statistics(child_id, days=7, db=db)
        attention_score = AttentionService.get_attention_score(child_id, db=db)
        
        report_data = {
            'period': 'weekly',
            'child_id': child_id,
            'emotion_statistics': emotion_stats,
            'attention_score': attention_score,
            'generated_at': datetime.utcnow().isoformat()
        }
        
        # Save report
        try:
            report = Report(
                child_id=child_id,
                report_type='weekly',
                data=report_data
            )
            db.add(report)
            db.commit()
        except Exception:
            pass
        
        return report_data
    except Exception:
        return build_demo_report(child_id, 'weekly')

@router.get("/child/{child_id}/monthly")
async def get_monthly_report(
    child_id: int,
    db: Session = Depends(get_db)
):
    """Get monthly report for child"""
    try:
        emotion_stats = EmotionService.get_emotion_statistics(child_id, days=30, db=db)
        attention_score = AttentionService.get_attention_score(child_id, db=db)
        
        report_data = {
            'period': 'monthly',
            'child_id': child_id,
            'emotion_statistics': emotion_stats,
            'attention_score': attention_score,
            'generated_at': datetime.utcnow().isoformat()
        }
        
        # Save report
        try:
            report = Report(
                child_id=child_id,
                report_type='monthly',
                data=report_data
            )
            db.add(report)
            db.commit()
        except Exception:
            pass
        
        return report_data
    except Exception:
        return build_demo_report(child_id, 'monthly')

@router.get("/child/{child_id}/all")
async def get_all_reports(
    child_id: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get all reports for child"""
    try:
        reports = db.query(Report).filter(
            Report.child_id == child_id
        ).offset(skip).limit(limit).all()
        
        return {
            'data': reports,
            'count': len(reports)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/child/{child_id}/export")
async def export_report(
    child_id: int,
    report_type: str = 'weekly',
    db: Session = Depends(get_db)
):
    """Export report as JSON"""
    try:
        if report_type == 'weekly':
            report_data = await get_weekly_report(child_id, db)
        elif report_type == 'monthly':
            report_data = await get_monthly_report(child_id, db)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid report type"
            )
        
        return {
            'status': 'success',
            'data': report_data
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

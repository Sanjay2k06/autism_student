from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.postgres import get_db
from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel

router = APIRouter(prefix="/learning", tags=["learning"])

# ============= DEMO DATA =============
# Demo accounts for different roles
demo_users = {
    "demo@local.dev": {"email": "demo@local.dev", "name": "Demo Student", "role": "student"},
    "parent@local.dev": {"email": "parent@local.dev", "name": "Demo Parent", "role": "parent"},
    "teacher@local.dev": {"email": "teacher@local.dev", "name": "Demo Teacher", "role": "teacher"},
    "admin@local.dev": {"email": "admin@local.dev", "name": "Demo Admin", "role": "admin"},
}

# Demo students
demo_students = {
    1: {
        "id": 1,
        "name": "Alex Student",
        "email": "demo@local.dev",
        "age": 8,
        "level": "beginner",
        "autism_level": "level_2",
        "parent_name": "Demo Parent",
        "total_stars": 45,
        "total_points": 230,
        "courses_completed": 3,
    },
    2: {
        "id": 2,
        "name": "Jordan Learn",
        "email": "demo@local.dev",
        "age": 9,
        "level": "intermediate",
        "autism_level": "level_1",
        "parent_name": "Demo Parent",
        "total_stars": 62,
        "total_points": 315,
        "courses_completed": 5,
    },
}

# Role-based student linking
demo_parent_students = {"parent@local.dev": [1, 2]}
demo_teacher_students = {"teacher@local.dev": [1, 2]}
demo_user_profiles = {}

# ============= PYDANTIC MODELS =============
class CreateSessionRequest(BaseModel):
    child_id: int
    title: str
    content: str
    duration_minutes: int

class SessionResponse(BaseModel):
    id: int
    child_id: int
    title: str
    content: str
    duration_minutes: int
    created_at: str
    ended_at: Optional[str] = None
    engagement_score: float = 0.0

class StudentProfile(BaseModel):
    id: int
    name: str
    email: str
    age: int
    level: str
    parent_name: Optional[str] = None
    teacher_name: Optional[str] = None
    autism_level: Optional[str] = None
    total_stars: int = 0
    total_points: int = 0
    courses_completed: int = 0

class ProgressUpdate(BaseModel):
    student_id: int
    course_id: int
    completed: bool
    points_earned: int = 0


class CreateStudentRequest(BaseModel):
    name: str
    email: str
    age: int
    level: str = "beginner"
    parent_name: Optional[str] = None
    teacher_name: Optional[str] = None
    autism_level: Optional[str] = None
    parent_email: Optional[str] = None
    teacher_email: Optional[str] = None


class UserOnboardingProfile(BaseModel):
    role: str
    user_name: str
    email: str
    child_name: Optional[str] = None
    child_age: Optional[int] = None
    autism_level: Optional[str] = None
    learning_level: str = "beginner"


class ParentChildRequest(BaseModel):
    parent_email: str
    parent_name: str
    child_name: str
    child_age: int
    autism_level: str
    child_email: Optional[str] = None

# ============= IN-MEMORY STORAGE (Demo Mode) =============
demo_sessions = {}
demo_progress = {}
session_counter = 1
student_counter = 3

# ============= SESSION ENDPOINTS =============
@router.post("/sessions", response_model=SessionResponse)
async def create_session(
    request: CreateSessionRequest,
    db: Session = Depends(get_db)
):
    """Create new learning session"""
    global session_counter
    
    # Demo mode (no database required)
    session_id = session_counter
    session_counter += 1
    
    demo_sessions[session_id] = {
        "id": session_id,
        "child_id": request.child_id,
        "title": request.title,
        "content": request.content,
        "duration_minutes": request.duration_minutes,
        "created_at": datetime.utcnow().isoformat(),
        "ended_at": None,
        "engagement_score": 0.0
    }
    
    return demo_sessions[session_id]

@router.get("/sessions/{session_id}", response_model=SessionResponse)
async def get_session(session_id: int, db: Session = Depends(get_db)):
    """Get session details"""
    if session_id in demo_sessions:
        return demo_sessions[session_id]
    
    raise HTTPException(status_code=404, detail="Session not found")

@router.put("/sessions/{session_id}/end")
async def end_session(
    session_id: int,
    engagement_score: float = 0.0,
    db: Session = Depends(get_db)
):
    """End learning session"""
    if session_id in demo_sessions:
        demo_sessions[session_id]["ended_at"] = datetime.utcnow().isoformat()
        demo_sessions[session_id]["engagement_score"] = engagement_score
        return {"status": "success", "session": demo_sessions[session_id]}
    
    raise HTTPException(status_code=404, detail="Session not found")

# ============= STUDENT PROFILE ENDPOINTS =============
@router.get("/students/{student_id}", response_model=StudentProfile)
async def get_student_profile(
    student_id: int,
    db: Session = Depends(get_db),
    requester_role: Optional[str] = None,
    requester_email: Optional[str] = None,
):
    """Get student profile with role-based access control (demo mode)."""
    student = demo_students.get(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Parent may only access their linked children
    if requester_role == 'parent' and requester_email:
        allowed = demo_parent_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    # Teacher may only access their linked students
    if requester_role == 'teacher' and requester_email:
        allowed = demo_teacher_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    return student

@router.get("/students", response_model=List[StudentProfile])
async def list_students(
    db: Session = Depends(get_db),
    requester_role: Optional[str] = None,
    requester_email: Optional[str] = None,
):
    """List students with role-based visibility.

    - parent: returns students linked to that parent
    - teacher: returns students linked to that teacher
    - admin or unspecified: returns all students
    """
    # Parent view
    if requester_role == 'parent' and requester_email:
        student_ids = demo_parent_students.get(requester_email, [])
        return [demo_students[sid] for sid in student_ids if sid in demo_students]

    # Teacher view
    if requester_role == 'teacher' and requester_email:
        student_ids = demo_teacher_students.get(requester_email, [])
        return [demo_students[sid] for sid in student_ids if sid in demo_students]

    # Admin or default: return all
    return list(demo_students.values())

@router.post("/students")
async def create_student(
    request: CreateStudentRequest,
    db: Session = Depends(get_db)
):
    """Create new student"""
    global student_counter
    
    student_id = student_counter
    student_counter += 1
    
    demo_students[student_id] = {
        "id": student_id,
        "name": request.name,
        "email": request.email,
        "age": request.age,
        "level": request.level,
        "parent_name": request.parent_name,
        "teacher_name": request.teacher_name,
        "autism_level": request.autism_level,
        "total_stars": 0,
        "total_points": 0,
        "courses_completed": 0
    }

    if request.parent_email:
        if request.parent_email not in demo_parent_students:
            demo_parent_students[request.parent_email] = []
        demo_parent_students[request.parent_email].append(student_id)

    if request.teacher_email:
        if request.teacher_email not in demo_teacher_students:
            demo_teacher_students[request.teacher_email] = []
        demo_teacher_students[request.teacher_email].append(student_id)
    
    return {"id": student_id, "message": "Student created", "student": demo_students[student_id]}


@router.post("/parent/add-child")
async def parent_add_child(request: ParentChildRequest, db: Session = Depends(get_db)):
    """Parent creates child profile and links to their account"""
    global student_counter

    student_id = student_counter
    student_counter += 1

    student_email = request.child_email or f"{request.child_name.lower().replace(' ', '')}@student.local"
    demo_students[student_id] = {
        "id": student_id,
        "name": request.child_name,
        "email": student_email,
        "age": request.child_age,
        "level": "beginner",
        "parent_name": request.parent_name,
        "teacher_name": None,
        "autism_level": request.autism_level,
        "total_stars": 0,
        "total_points": 0,
        "courses_completed": 0,
    }

    if request.parent_email not in demo_parent_students:
        demo_parent_students[request.parent_email] = []
    demo_parent_students[request.parent_email].append(student_id)

    return {"status": "success", "student": demo_students[student_id]}


@router.post("/onboarding/profile")
async def save_onboarding_profile(request: UserOnboardingProfile, db: Session = Depends(get_db)):
    """Persist role-specific onboarding information"""
    demo_user_profiles[request.email] = {
        "role": request.role,
        "user_name": request.user_name,
        "email": request.email,
        "child_name": request.child_name,
        "child_age": request.child_age,
        "autism_level": request.autism_level,
        "learning_level": request.learning_level,
        "updated_at": datetime.utcnow().isoformat(),
    }

    return {"status": "saved", "profile": demo_user_profiles[request.email]}


@router.get("/onboarding/profile")
async def get_onboarding_profile(email: str, db: Session = Depends(get_db)):
    """Get onboarding profile by user email"""
    profile = demo_user_profiles.get(email)
    if not profile:
        return {"profile": None}
    return {"profile": profile}


@router.get("/parent/{parent_email}/students")
async def get_parent_students(parent_email: str, db: Session = Depends(get_db)):
    """Get students linked to a parent"""
    student_ids = demo_parent_students.get(parent_email, [])
    students = [demo_students[sid] for sid in student_ids if sid in demo_students]
    return {"parent_email": parent_email, "students": students, "total": len(students)}


@router.get("/teacher/{teacher_email}/students")
async def get_teacher_students(teacher_email: str, db: Session = Depends(get_db)):
    """Get students linked to a teacher"""
    student_ids = demo_teacher_students.get(teacher_email, [])
    students = [demo_students[sid] for sid in student_ids if sid in demo_students]
    return {"teacher_email": teacher_email, "students": students, "total": len(students)}


@router.get("/admin/overview")
async def get_admin_overview(db: Session = Depends(get_db)):
    """Admin view of all parents, teachers, and students"""
    parent_links = [
        {
            "parent_email": parent_email,
            "students": [demo_students[sid] for sid in student_ids if sid in demo_students],
        }
        for parent_email, student_ids in demo_parent_students.items()
    ]

    teacher_links = [
        {
            "teacher_email": teacher_email,
            "students": [demo_students[sid] for sid in student_ids if sid in demo_students],
        }
        for teacher_email, student_ids in demo_teacher_students.items()
    ]

    return {
        "students": list(demo_students.values()),
        "parent_links": parent_links,
        "teacher_links": teacher_links,
        "totals": {
            "students": len(demo_students),
            "parents": len(demo_parent_students),
            "teachers": len(demo_teacher_students),
        },
    }

# ============= PROGRESS TRACKING ENDPOINTS =============
@router.post("/progress")
async def update_progress(request: ProgressUpdate, db: Session = Depends(get_db)):
    """Track course progress"""
    progress_id = f"{request.student_id}_{request.course_id}"
    
    demo_progress[progress_id] = {
        "student_id": request.student_id,
        "course_id": request.course_id,
        "completed": request.completed,
        "points_earned": request.points_earned,
        "updated_at": datetime.utcnow().isoformat()
    }
    
    # Update student stars/points
    if request.student_id in demo_students:
        demo_students[request.student_id]["total_points"] += request.points_earned
        demo_students[request.student_id]["total_stars"] += (10 if request.completed else 0)
        if request.completed:
            demo_students[request.student_id]["courses_completed"] += 1
    
    return {"status": "success", "progress": demo_progress[progress_id]}

@router.get("/progress/{student_id}")
async def get_student_progress(student_id: int, db: Session = Depends(get_db)):
    """Get student's course progress"""
    progress = [p for p in demo_progress.values() if p["student_id"] == student_id]
    return {"student_id": student_id, "progress": progress, "total": len(progress)}

# ============= STATS/ANALYTICS ENDPOINTS =============
@router.get("/stats/{student_id}")
async def get_student_stats(student_id: int, db: Session = Depends(get_db)):
    """Get student learning statistics"""
    student = demo_students.get(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student_sessions = [s for s in demo_sessions.values() if s["child_id"] == student_id]
    
    return {
        "student_id": student_id,
        "student_name": student["name"],
        "total_sessions": len(student_sessions),
        "total_stars": student["total_stars"],
        "total_points": student["total_points"],
        "courses_completed": student["courses_completed"],
        "current_level": student["level"],
        "average_engagement": sum(s["engagement_score"] for s in student_sessions) / max(len(student_sessions), 1) if student_sessions else 0
    }


@router.get("/results/{student_id}")
async def get_student_results(
    student_id: int,
    db: Session = Depends(get_db),
    requester_role: Optional[str] = None,
    requester_email: Optional[str] = None,
):
    """Parent/teacher result view with emotion history and progress"""
    student = demo_students.get(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Access control
    if requester_role == 'parent' and requester_email:
        allowed = demo_parent_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    if requester_role == 'teacher' and requester_email:
        allowed = demo_teacher_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    student_sessions = [s for s in demo_sessions.values() if s["child_id"] == student_id]
    progress_items = [p for p in demo_progress.values() if p["student_id"] == student_id]

    try:
        from app.routers.emotion import demo_emotions
        emotion_items = demo_emotions.get(student_id, [])
    except Exception:
        emotion_items = []

    return {
        "student": student,
        "sessions": student_sessions,
        "progress": progress_items,
        "emotions": emotion_items[-20:],
        "summary": {
            "total_sessions": len(student_sessions),
            "total_progress_records": len(progress_items),
            "emotion_events": len(emotion_items),
            "total_points": student.get("total_points", 0),
            "total_stars": student.get("total_stars", 0),
        },
    }

@router.get("/dashboard/{student_id}")
async def get_dashboard_data(
    student_id: int,
    db: Session = Depends(get_db),
    requester_role: Optional[str] = None,
    requester_email: Optional[str] = None,
):
    """Get complete dashboard data"""
    student = demo_students.get(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Access control similar to results
    if requester_role == 'parent' and requester_email:
        allowed = demo_parent_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    if requester_role == 'teacher' and requester_email:
        allowed = demo_teacher_students.get(requester_email, [])
        if student_id not in allowed:
            raise HTTPException(status_code=403, detail="Forbidden")

    stats = await get_student_stats(student_id, db)

    return {
        "student": student,
        "stats": stats,
        "recent_sessions": [s for s in demo_sessions.values() if s["child_id"] == student_id][-5:],
        "next_character_unlock": student["total_stars"] + 10
    }

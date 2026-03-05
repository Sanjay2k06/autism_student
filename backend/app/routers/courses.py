"""Course management and AI-powered guidance routes"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.postgres import get_db
from app.ai_modules.ai_assistant import get_ai_assistant
from pydantic import BaseModel

# Import YouTube course library
try:
    from app.youtube_library import COMPLETE_YOUTUBE_LIBRARY
except ImportError:
    COMPLETE_YOUTUBE_LIBRARY = []

router = APIRouter(prefix="/courses", tags=["courses"])

class CourseGenerateRequest(BaseModel):
    topic: str
    age: int
    autism_level: str = "moderate"

class GuidanceRequest(BaseModel):
    emotion_data: dict
    attention_data: dict
    child_id: int

class VoiceFeedbackRequest(BaseModel):
    emotion: str
    context: str = ""


class ParentAssignCourseRequest(BaseModel):
    parent_email: str
    student_id: int
    course_id: int


class TeacherCourseCreateRequest(BaseModel):
    teacher_email: str
    title: str
    description: str
    level: str = "beginner"
    student_id: Optional[int] = None
    autism_level: Optional[str] = None


demo_teacher_courses = []
demo_parent_course_assignments = {}

@router.post("/generate")
async def generate_course(request: CourseGenerateRequest):
    """Generate AI-powered autism-friendly course"""
    ai_assistant = get_ai_assistant()
    result = await ai_assistant.generate_course_content(
        topic=request.topic,
        age=request.age,
        autism_level=request.autism_level
    )
    return result

@router.post("/guidance")
async def get_teacher_guidance(request: GuidanceRequest):
    """Get AI-powered teacher guidance based on student behavior"""
    ai_assistant = get_ai_assistant()
    result = await ai_assistant.generate_teacher_guidance(
        emotion_data=request.emotion_data,
        attention_data=request.attention_data
    )
    return result

@router.post("/voice-feedback")
async def get_voice_feedback(request: VoiceFeedbackRequest):
    """Get AI-generated voice feedback text"""
    ai_assistant = get_ai_assistant()
    feedback_text = await ai_assistant.generate_voice_feedback(
        emotion=request.emotion,
        context=request.context
    )
    return {"text": feedback_text, "emotion": request.emotion}

@router.get("/library")
async def get_course_library(
    category: Optional[str] = None,
    level: Optional[str] = None,
    autism_level: Optional[str] = None,
    limit: Optional[int] = None
):
    """Get available autism learning courses with 200+ YouTube videos"""
    courses = COMPLETE_YOUTUBE_LIBRARY
    
    # Filter by category
    if category:
        courses = [c for c in courses if c["category"].lower() == category.lower()]
    
    # Filter by level
    if level:
        courses = [c for c in courses if c["level"] == level]
    
    # Filter by autism level
    if autism_level:
        courses = [c for c in courses if autism_level in c.get("autism_level", [])]
    
    # Apply limit
    if limit:
        courses = courses[:limit]
    
    return {
        "courses": courses,
        "total": len(courses),
        "total_videos": sum(len(c.get("videos", [])) for c in courses),
        "categories": list(set(c["category"] for c in COMPLETE_YOUTUBE_LIBRARY))
    }

@router.get("/course/{course_id}")
async def get_course_detail(course_id: int):
    """Get detailed course information"""
    course = next((c for c in COMPLETE_YOUTUBE_LIBRARY if c.get("id") == course_id), None)
    if course:
        detailed = dict(course)
        detailed.setdefault("progress", 0)
        detailed.setdefault("enrolled", True)
        detailed.setdefault("modules", len(detailed.get("videos", [])))
        return detailed

    raise HTTPException(status_code=404, detail="Course not found")


@router.get("/{course_id}")
async def get_course_detail_compat(course_id: int):
    """Compatibility route for clients calling /api/courses/{id}"""
    return await get_course_detail(course_id)


@router.post("/teacher/create")
async def create_teacher_course(request: TeacherCourseCreateRequest):
    """Teacher creates a custom course and optionally links it to a student"""
    course_id = len(demo_teacher_courses) + 1000
    course = {
        "id": course_id,
        "title": request.title,
        "description": request.description,
        "duration": "4 weeks",
        "level": request.level,
        "modules": 6,
        "visual_supports": True,
        "sensory_friendly": True,
        "teacher_email": request.teacher_email,
        "student_id": request.student_id,
        "autism_level": request.autism_level,
        "created_at": "now",
    }
    demo_teacher_courses.append(course)
    return {"status": "created", "course": course}


@router.get("/teacher/{teacher_email}/courses")
async def get_teacher_courses(teacher_email: str):
    """Get courses created by a teacher"""
    courses = [c for c in demo_teacher_courses if c.get("teacher_email") == teacher_email]
    return {"teacher_email": teacher_email, "courses": courses, "total": len(courses)}


@router.post("/parent/assign")
async def parent_assign_course(request: ParentAssignCourseRequest):
    """Parent assigns a course to their student"""
    key = f"{request.parent_email}:{request.student_id}"
    if key not in demo_parent_course_assignments:
        demo_parent_course_assignments[key] = []

    if request.course_id not in demo_parent_course_assignments[key]:
        demo_parent_course_assignments[key].append(request.course_id)

    return {
        "status": "assigned",
        "parent_email": request.parent_email,
        "student_id": request.student_id,
        "course_ids": demo_parent_course_assignments[key],
    }


@router.get("/parent/{parent_email}/students-courses")
async def get_parent_students_courses(parent_email: str):
    """Get all course assignments done by parent"""
    mappings = []
    for key, course_ids in demo_parent_course_assignments.items():
        p_email, student_id = key.split(":")
        if p_email == parent_email:
            mappings.append({"student_id": int(student_id), "course_ids": course_ids})

    return {"parent_email": parent_email, "assignments": mappings, "total": len(mappings)}


@router.get("/student/{student_id}/assigned")
async def get_student_assigned_courses(student_id: int):
    """Get assigned course details for a student"""
    assigned_course_ids = []
    for key, course_ids in demo_parent_course_assignments.items():
        _, sid = key.split(":")
        if int(sid) == student_id:
            assigned_course_ids.extend(course_ids)

    library = (await get_course_library())["courses"]
    teacher_courses = [c for c in demo_teacher_courses if c.get("student_id") == student_id]
    assigned_from_library = [c for c in library if c["id"] in assigned_course_ids]

    return {
        "student_id": student_id,
        "courses": assigned_from_library + teacher_courses,
        "total": len(assigned_from_library) + len(teacher_courses),
    }

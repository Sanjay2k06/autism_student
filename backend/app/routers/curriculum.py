from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.utils.autism_dataset import autism_dataset

router = APIRouter(prefix="/courses", tags=["courses"])

class CourseResponse(BaseModel):
    id: int
    title: str
    description: str
    level: str
    category: str
    duration: str
    modules: int

class CourseDetailResponse(BaseModel):
    id: int
    title: str
    description: str
    level: str
    category: str
    duration: str
    modules: list
    lessons: list
    activities: list
    total_lessons: int
    total_activities: int
    estimated_completion: str

@router.get("/library", response_model=dict)
async def get_courses_library(category: str = None, level: str = None):
    """Get courses from real autism dataset"""
    courses = autism_dataset.courses
    
    if category:
        courses = [c for c in courses if c["category"] == category]
    if level:
        courses = [c for c in courses if c["level"] == level]
    
    return {
        "courses": courses,
        "total": len(courses),
        "categories": list(set(c["category"] for c in autism_dataset.courses))
    }

@router.get("/course/{course_id}", response_model=dict)
async def get_course_details(course_id: int):
    """Get detailed course with all modules and lessons"""
    course_detail = autism_dataset.get_course_details(course_id)
    
    if not course_detail:
        raise HTTPException(status_code=404, detail="Course not found")
    
    return course_detail

@router.get("/categories", response_model=dict)
async def get_categories():
    """Get all course categories"""
    categories = {
        "social": "Social Communication",
        "emotional": "Emotional Regulation",
        "daily_living": "Daily Living Skills",
        "academic": "Academic Support",
        "sensory": "Sensory & Motor Skills"
    }
    courses_by_cat = {cat: len(autism_dataset.get_courses_by_category(cat)) for cat in categories.keys()}
    
    return {
        "categories": [
            {"id": cat, "name": name, "count": courses_by_cat[cat]}
            for cat, name in categories.items()
        ]
    }

@router.get("/statistics", response_model=dict)
async def get_dataset_statistics():
    """Get comprehensive dataset statistics"""
    return autism_dataset.get_statistics()

@router.get("/search", response_model=dict)
async def search_courses(query: str):
    """Search courses by title or description"""
    results = [
        c for c in autism_dataset.courses
        if query.lower() in c["title"].lower() or query.lower() in c["description"].lower()
    ]
    
    return {"results": results, "count": len(results)}

@router.get("/modules/{course_id}", response_model=dict)
async def get_course_modules(course_id: int):
    """Get all modules for a course"""
    modules = [m for m in autism_dataset.modules if m["course_id"] == course_id]
    
    if not modules:
        raise HTTPException(status_code=404, detail="No modules found")
    
    return {"modules": modules, "total": len(modules)}

@router.get("/lessons/{module_id}", response_model=dict)
async def get_module_lessons(module_id: int):
    """Get all lessons for a module"""
    lessons = [l for l in autism_dataset.lessons if l["module_id"] == module_id]
    
    if not lessons:
        raise HTTPException(status_code=404, detail="No lessons found")
    
    return {"lessons": lessons, "total": len(lessons)}

@router.get("/activities/{lesson_id}", response_model=dict)
async def get_lesson_activities(lesson_id: int):
    """Get all activities for a lesson"""
    activities = [a for a in autism_dataset.activities if a["lesson_id"] == lesson_id]
    
    if not activities:
        raise HTTPException(status_code=404, detail="No activities found")
    
    return {"activities": activities, "total": len(activities)}

@router.get("/recommended", response_model=dict)
async def get_recommended_courses(user_level: str = "beginner"):
    """Get recommended courses for user level"""
    recommended = [c for c in autism_dataset.courses if c["level"] == user_level]
    
    # Sort by category to show variety
    recommended = sorted(recommended, key=lambda x: x["category"])
    
    return {
        "courses": recommended[:10],
        "total": len(recommended),
        "level": user_level
    }

@router.get("/trending", response_model=dict)
async def get_trending_courses():
    """Get trending/popular courses"""
    # Return courses from different categories
    trending = []
    for cat in ["social", "emotional", "daily_living", "academic", "sensory"]:
        cat_courses = autism_dataset.get_courses_by_category(cat)
        if cat_courses:
            trending.append(cat_courses[0])
    
    return {"courses": trending, "total": len(trending)}

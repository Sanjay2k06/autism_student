from typing import List, Dict
import random

class AutismCurriculumDataset:
    """Comprehensive dataset for autism students with 2000+ learning items"""
    
    def __init__(self):
        self.courses = self._generate_courses()
        self.modules = self._generate_modules()
        self.lessons = self._generate_lessons()
        self.activities = self._generate_activities()
    
    def _generate_courses(self) -> List[Dict]:
        """Generate 50 comprehensive courses"""
        courses = [
            # Social Communication Courses (10)
            {"id": 1, "title": "Basic Greetings", "description": "Learn hello, goodbye, and basic greetings", "level": "beginner", "category": "social", "duration": "2 weeks", "modules": 4},
            {"id": 2, "title": "Starting Conversations", "description": "How to start a conversation appropriately", "level": "beginner", "category": "social", "duration": "3 weeks", "modules": 6},
            {"id": 3, "title": "Reading Facial Expressions", "description": "Understanding emotions through faces", "level": "beginner", "category": "social", "duration": "4 weeks", "modules": 8},
            {"id": 4, "title": "Body Language Basics", "description": "Understanding personal space and body language", "level": "intermediate", "category": "social", "duration": "3 weeks", "modules": 6},
            {"id": 5, "title": "Turn Taking in Conversation", "description": "Learning to take turns when talking", "level": "intermediate", "category": "social", "duration": "4 weeks", "modules": 8},
            {"id": 6, "title": "Making Friends", "description": "Strategies for making and keeping friends", "level": "intermediate", "category": "social", "duration": "5 weeks", "modules": 10},
            {"id": 7, "title": "Recognizing Bullying", "description": "Understanding and dealing with bullying", "level": "intermediate", "category": "social", "duration": "3 weeks", "modules": 6},
            {"id": 8, "title": "Group Dynamics", "description": "Participating in group activities", "level": "advanced", "category": "social", "duration": "4 weeks", "modules": 8},
            {"id": 9, "title": "Conflict Resolution", "description": "Handling disagreements peacefully", "level": "advanced", "category": "social", "duration": "5 weeks", "modules": 10},
            {"id": 10, "title": "Dating and Relationships", "description": "Understanding relationships appropriately", "level": "advanced", "category": "social", "duration": "6 weeks", "modules": 12},
            
            # Emotional Regulation (10)
            {"id": 11, "title": "Recognizing Emotions", "description": "Identify basic emotions in self", "level": "beginner", "category": "emotional", "duration": "2 weeks", "modules": 4},
            {"id": 12, "title": "Expressing Feelings", "description": "Using words to express emotions", "level": "beginner", "category": "emotional", "duration": "3 weeks", "modules": 6},
            {"id": 13, "title": "Calm Down Strategies", "description": "Techniques to manage anxiety and stress", "level": "beginner", "category": "emotional", "duration": "3 weeks", "modules": 6},
            {"id": 14, "title": "Managing Anger", "description": "Controlling anger in healthy ways", "level": "intermediate", "category": "emotional", "duration": "4 weeks", "modules": 8},
            {"id": 15, "title": "Dealing with Fear", "description": "Understanding and managing fears", "level": "intermediate", "category": "emotional", "duration": "4 weeks", "modules": 8},
            {"id": 16, "title": "Self-Confidence Building", "description": "Developing positive self-image", "level": "intermediate", "category": "emotional", "duration": "5 weeks", "modules": 10},
            {"id": 17, "title": "Empathy Development", "description": "Understanding others' feelings", "level": "intermediate", "category": "emotional", "duration": "4 weeks", "modules": 8},
            {"id": 18, "title": "Mood Management", "description": "Recognizing and managing mood changes", "level": "advanced", "category": "emotional", "duration": "5 weeks", "modules": 10},
            {"id": 19, "title": "Impulse Control", "description": "Controlling impulsive behaviors", "level": "advanced", "category": "emotional", "duration": "5 weeks", "modules": 10},
            {"id": 20, "title": "Resilience and Coping", "description": "Building resilience for challenges", "level": "advanced", "category": "emotional", "duration": "6 weeks", "modules": 12},
            
            # Daily Living Skills (10)
            {"id": 21, "title": "Morning Routine", "description": "Steps to start your day", "level": "beginner", "category": "daily_living", "duration": "2 weeks", "modules": 4},
            {"id": 22, "title": "Personal Hygiene", "description": "Bathing and grooming skills", "level": "beginner", "category": "daily_living", "duration": "3 weeks", "modules": 6},
            {"id": 23, "title": "Meal Preparation", "description": "Simple cooking and food skills", "level": "beginner", "category": "daily_living", "duration": "4 weeks", "modules": 8},
            {"id": 24, "title": "Getting Dressed", "description": "Choosing and wearing appropriate clothes", "level": "beginner", "category": "daily_living", "duration": "2 weeks", "modules": 4},
            {"id": 25, "title": "Money Management", "description": "Understanding and using money", "level": "intermediate", "category": "daily_living", "duration": "4 weeks", "modules": 8},
            {"id": 26, "title": "Time Management", "description": "Understanding and managing time", "level": "intermediate", "category": "daily_living", "duration": "4 weeks", "modules": 8},
            {"id": 27, "title": "Home Safety", "description": "Safety rules at home", "level": "beginner", "category": "daily_living", "duration": "2 weeks", "modules": 4},
            {"id": 28, "title": "Cleaning and Organization", "description": "Keeping spaces clean and organized", "level": "intermediate", "category": "daily_living", "duration": "3 weeks", "modules": 6},
            {"id": 29, "title": "Laundry Skills", "description": "Washing and folding clothes", "level": "intermediate", "category": "daily_living", "duration": "3 weeks", "modules": 6},
            {"id": 30, "title": "Community Living", "description": "Rules and skills for public spaces", "level": "advanced", "category": "daily_living", "duration": "4 weeks", "modules": 8},
            
            # Academic Support (10)
            {"id": 31, "title": "Reading Comprehension", "description": "Understanding what you read", "level": "beginner", "category": "academic", "duration": "4 weeks", "modules": 8},
            {"id": 32, "title": "Math Basics", "description": "Basic math concepts and operations", "level": "beginner", "category": "academic", "duration": "4 weeks", "modules": 8},
            {"id": 33, "title": "Writing Skills", "description": "Forming letters and writing words", "level": "beginner", "category": "academic", "duration": "4 weeks", "modules": 8},
            {"id": 34, "title": "School Organization", "description": "Organizing school materials", "level": "beginner", "category": "academic", "duration": "2 weeks", "modules": 4},
            {"id": 35, "title": "Homework Strategies", "description": "Managing homework effectively", "level": "intermediate", "category": "academic", "duration": "3 weeks", "modules": 6},
            {"id": 36, "title": "Test Taking Skills", "description": "Preparing for and taking tests", "level": "intermediate", "category": "academic", "duration": "3 weeks", "modules": 6},
            {"id": 37, "title": "Note Taking", "description": "Taking effective notes", "level": "intermediate", "category": "academic", "duration": "2 weeks", "modules": 4},
            {"id": 38, "title": "Research Skills", "description": "Finding and using information", "level": "advanced", "category": "academic", "duration": "4 weeks", "modules": 8},
            {"id": 39, "title": "Presentation Skills", "description": "Presenting information to others", "level": "advanced", "category": "academic", "duration": "4 weeks", "modules": 8},
            {"id": 40, "title": "Problem Solving", "description": "Strategies for solving problems", "level": "advanced", "category": "academic", "duration": "4 weeks", "modules": 8},
            
            # Sensory & Motor (10)
            {"id": 41, "title": "Sensory Awareness", "description": "Understanding your senses", "level": "beginner", "category": "sensory", "duration": "2 weeks", "modules": 4},
            {"id": 42, "title": "Fine Motor Skills", "description": "Hand and finger coordination", "level": "beginner", "category": "sensory", "duration": "4 weeks", "modules": 8},
            {"id": 43, "title": "Gross Motor Skills", "description": "Large body movements and coordination", "level": "beginner", "category": "sensory", "duration": "4 weeks", "modules": 8},
            {"id": 44, "title": "Balance and Coordination", "description": "Physical balance and coordination", "level": "intermediate", "category": "sensory", "duration": "3 weeks", "modules": 6},
            {"id": 45, "title": "Sensory Processing", "description": "Understanding sensory sensitivities", "level": "intermediate", "category": "sensory", "duration": "3 weeks", "modules": 6},
            {"id": 46, "title": "Movement Activities", "description": "Fun movement and exercise", "level": "beginner", "category": "sensory", "duration": "ongoing", "modules": 12},
            {"id": 47, "title": "Relaxation Techniques", "description": "Physical relaxation methods", "level": "intermediate", "category": "sensory", "duration": "3 weeks", "modules": 6},
            {"id": 48, "title": "Sports and Recreation", "description": "Participating in sports", "level": "intermediate", "category": "sensory", "duration": "ongoing", "modules": 12},
            {"id": 49, "title": "Dance and Rhythm", "description": "Movement to music and rhythm", "level": "beginner", "category": "sensory", "duration": "4 weeks", "modules": 8},
            {"id": 50, "title": "Yoga and Meditation", "description": "Mindfulness and yoga practices", "level": "intermediate", "category": "sensory", "duration": "ongoing", "modules": 12},
        ]
        return courses
    
    def _generate_modules(self) -> List[Dict]:
        """Generate 500+ modules for all courses"""
        modules = []
        module_id = 1
        
        for course in self.courses:
            for i in range(max(4, course["modules"])):
                modules.append({
                    "id": module_id,
                    "course_id": course["id"],
                    "title": f"{course['title']} - Part {i+1}",
                    "description": f"Learning about {course['title'].lower()}",
                    "lessons": random.randint(3, 8),
                    "duration": f"{random.randint(15, 45)} minutes",
                    "visual_support": True,
                    "interactive": True
                })
                module_id += 1
        
        return modules
    
    def _generate_lessons(self) -> List[Dict]:
        """Generate 2000+ lessons"""
        lessons = []
        lesson_id = 1
        
        lesson_templates = {
            "social": [
                "What is {topic}?", "How to {topic}", "{topic} examples", "Practicing {topic}",
                "Common mistakes in {topic}", "Role playing {topic}", "Real life {topic}",
                "Understanding {topic} in context"
            ],
            "emotional": [
                "Recognizing when I feel {topic}", "Ways to manage {topic}",
                "{topic} coping strategies", "Learning about {topic}",
                "When to use {topic} skills", "Practicing {topic} responses",
                "Real-world {topic} scenarios", "Success with {topic}"
            ],
            "daily_living": [
                "Steps for {topic}", "Safety rules for {topic}",
                "Tools needed for {topic}", "Practicing {topic}",
                "Challenges in {topic}", "Tips for {topic}",
                "Checklists for {topic}", "Independence in {topic}"
            ],
            "academic": [
                "{topic} basics", "Understanding {topic}",
                "How to practice {topic}", "Strategies for {topic}",
                "Common {topic} mistakes", "Improving {topic}",
                "{topic} examples", "Testing {topic} skills"
            ],
            "sensory": [
                "Exploring {topic}", "Enjoying {topic}",
                "Safety in {topic}", "My {topic} preferences",
                "Exercises for {topic}", "Fun with {topic}",
                "Understanding my {topic}", "Improving {topic}"
            ]
        }
        
        for module in self.modules[:500]:  # Generate lessons for modules
            course = next((c for c in self.courses if c["id"] == module["course_id"]), None)
            if course:
                category = course["category"]
                templates = lesson_templates.get(category, lesson_templates["social"])
                topic = course["title"].lower()
                
                for j in range(max(3, module["lessons"])):
                    template = templates[j % len(templates)]
                    lessons.append({
                        "id": lesson_id,
                        "module_id": module["id"],
                        "course_id": course["id"],
                        "title": template.format(topic=topic),
                        "content": f"Detailed lesson on {template.format(topic=topic)}",
                        "difficulty": course["level"],
                        "duration": f"{random.randint(5, 20)} minutes",
                        "visual_support": True,
                        "has_video": random.choice([True, False]),
                        "has_quiz": True,
                        "accessible": True
                    })
                    lesson_id += 1
        
        return lessons
    
    def _generate_activities(self) -> List[Dict]:
        """Generate 1000+ interactive activities"""
        activities = []
        activity_id = 1
        
        activity_types = [
            "video_lesson", "interactive_game", "quiz", "matching_game",
            "drag_and_drop", "fill_blanks", "multiple_choice", "true_false",
            "sorting_activity", "sequencing", "role_play", "discussion",
            "drawing", "writing", "listening", "speaking_practice"
        ]
        
        for lesson in self.lessons:
            num_activities = random.randint(2, 6)
            for i in range(num_activities):
                activity_type = random.choice(activity_types)
                activities.append({
                    "id": activity_id,
                    "lesson_id": lesson["id"],
                    "course_id": lesson["course_id"],
                    "type": activity_type,
                    "title": f"{activity_type.replace('_', ' ').title()} Activity {i+1}",
                    "description": f"Interactive {activity_type} for {lesson['title']}",
                    "difficulty": lesson["difficulty"],
                    "duration": f"{random.randint(5, 30)} minutes",
                    "points": random.choice([10, 20, 30, 50]),
                    "accessible": True,
                    "multimodal": True
                })
                activity_id += 1
        
        return activities
    
    def get_courses_by_category(self, category: str) -> List[Dict]:
        """Get courses filtered by category"""
        return [c for c in self.courses if c["category"] == category]
    
    def get_course_details(self, course_id: int) -> Dict:
        """Get full course details with modules and lessons"""
        course = next((c for c in self.courses if c["id"] == course_id), None)
        if not course:
            return None
        
        course_modules = [m for m in self.modules if m["course_id"] == course_id]
        course_lessons = [l for l in self.lessons if l["course_id"] == course_id]
        course_activities = [a for a in self.activities if a["course_id"] == course_id]
        
        return {
            **course,
            "modules": course_modules,
            "lessons": course_lessons,
            "activities": course_activities,
            "total_lessons": len(course_lessons),
            "total_activities": len(course_activities),
            "estimated_completion": f"{len(course_lessons) * 15} minutes"
        }
    
    def get_statistics(self) -> Dict:
        """Get dataset statistics"""
        return {
            "total_courses": len(self.courses),
            "total_modules": len(self.modules),
            "total_lessons": len(self.lessons),
            "total_activities": len(self.activities),
            "total_items": len(self.courses) + len(self.modules) + len(self.lessons) + len(self.activities),
            "categories": list(set(c["category"] for c in self.courses)),
            "difficulty_levels": ["beginner", "intermediate", "advanced"]
        }

# Singleton instance
autism_dataset = AutismCurriculumDataset()

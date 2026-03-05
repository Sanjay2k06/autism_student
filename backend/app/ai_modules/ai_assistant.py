import google.generativeai as genai
import os
from typing import List, Dict
from app.config import settings

# Configure Google AI
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

class AIAssistant:
    """Google Gemini AI Assistant for course generation and guidance"""
    
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def generate_course_content(self, topic: str, age: int, autism_level: str) -> Dict:
        """Generate autism-friendly course content with detailed modules, lessons, and notes"""
        prompt = f"""
        Create a COMPREHENSIVE, detailed learning course for an autistic child aged {age} with {autism_level} support needs.
        Topic: {topic}
        
        Generate COMPLETE course structure with:
        
        1. COURSE OVERVIEW:
           - title: Engaging course title
           - description: 2-3 sentence overview
           - learning_objectives: List 5 specific, measurable learning goals
           - duration: Total estimated duration
           - difficulty: Age-appropriate difficulty level
        
        2. COURSE MODULES (Create 4-5 modules):
           For each module:
           - module_name: Clear, simple name
           - module_description: What students will learn
           - estimated_duration: e.g., "45 minutes"
           - learning_goals: 3-4 specific goals for this module
           
           3. LESSONS (3-4 lessons per module):
              - lesson_title: Clear, engaging title
              - lesson_content: 2-3 paragraphs of detailed explanation
              - key_concepts: Key points to remember
              - visual_supports: Describe visual aids (diagrams, charts, illustrations)
              - sensory_friendly_tips: How to present without sensory overload
              - interactive_activities: 2-3 hands-on activities
              - discussion_points: Questions for discussion
              
           4. QUIZ/ASSESSMENT:
              - quiz_questions: 3-4 comprehension questions
              - answer_explanations: Why each answer is correct
           
           5. MODULE NOTES:
              - teacher_notes: Tips for instructors
              - special_considerations: Autism-specific teaching strategies
              - expected_challenges: Common difficulties and solutions
              - reinforcement_activities: Extra practice suggestions
        
        3. ADDITIONAL RESOURCES:
           - reference_materials: Books, websites, videos
           - printable_resources: Lists of downloadable materials
           - progress_tracking: How to measure success
           - extension_activities: For advanced learners
        
        4. ACCESSIBILITY FEATURES:
           - sensory_considerations: Overall sensory-friendly design
           - self_regulation_breaks: When and how to take breaks
           - visual_schedule: Daily learning schedule
           - communication_supports: Alternative ways to express understanding
        
        Format as detailed, structured content. Be specific and comprehensive.
        Include emoji indicators for sections and maintain clear organization.
        """
        
        try:
            response = self.model.generate_content(prompt)
            course_text = response.text
            
            return {
                "id": int(id(topic) % 10000),
                "title": f"🤖 AI-Generated: {topic.title()}",
                "description": f"Comprehensive, autism-friendly course on {topic} tailored for age {age}",
                "content": course_text,
                "detailed_content": course_text,
                "level": "intermediate" if autism_level == "moderate" else "beginner" if autism_level == "severe" else "advanced",
                "category": topic,
                "duration": "4-6 weeks",
                "modules": 5,
                "lessons_per_module": 4,
                "autism_friendly": True,
                "success": True,
                "icon": "🤖",
                "ai_generated": True,
                "includes": {
                    "detailed_lessons": True,
                    "learning_objectives": True,
                    "visual_supports": True,
                    "interactive_activities": True,
                    "teacher_notes": True,
                    "sensory_considerations": True,
                    "quiz_assessments": True,
                    "progress_tracking": True
                }
            }
        except Exception as e:
            # Fallback with comprehensive mock course
            return self._generate_fallback_course(topic, age, autism_level)
    
    def _generate_fallback_course(self, topic: str, age: int, autism_level: str) -> Dict:
        """Generate a comprehensive fallback course when AI is unavailable"""
        support_text = {
            "mild": "advanced strategies with minimal support",
            "moderate": "balanced structure with visual supports and scaffolding",
            "severe": "step-by-step guidance with extensive visual supports and frequent breaks"
        }.get(autism_level, "structured support")
        
        fallback_content = f"""
        # 🎓 {topic.title()} - Comprehensive Learning Course
        
        ## Course Overview
        **Designed for:** Age {age} with {autism_level} support needs  
        **Duration:** 4-6 weeks  
        **Modules:** 5 comprehensive modules  
        **Lessons:** 20+ detailed lessons  
        **Total Hours:** 25-30 hours
        
        ---
        
        ## Learning Objectives
        By completing this course, students will:
        1. ✅ Understand foundational concepts of {topic}
        2. ✅ Apply knowledge in practical, real-world situations
        3. ✅ Develop problem-solving skills
        4. ✅ Build confidence and independence
        5. ✅ Create meaningful connections with content
        
        ---
        
        ## Course Structure
        
        ### Module 1️⃣: Introduction & Foundations
        **Duration:** 45 minutes per lesson × 4 lessons = 3 hours
        
        **Lesson 1.1: What is {topic}?**
        - Clear definition with simple examples
        - Real-world connections relevant to the child
        - Visual timeline or concept map
        **Activities:** Matching game, picture sorting, brainstorming list
        **Sensory Tips:** Use consistent colors, minimal text, clear fonts (Arial or Comic Sans)
        **Visual Supports:** Color-coded diagrams, step-by-step photos
        
        **Lesson 1.2: Why {topic} Matters**
        - Relevance to daily life
        - Examples from child's interests
        - Personal connections
        **Activities:** Story creation, real-world examples hunt, discussion
        **Teacher Notes:** Connect to existing interests; use preferred communication style
        **Special Considerations:** Provide breaks between activities; use predictable routines
        
        **Lesson 1.3: {topic} in the Real World**
        - Authentic examples
        - Case studies
        - Success stories
        **Activities:** Video clips analysis, interview simulations, role-play scenarios
        **Reinforcement:** Repetition with variations; multi-sensory approaches
        
        **Lesson 1.4: Getting Started**
        - Basic skills introduction
        - Safety guidelines
        - Tool/resource exploration
        **Activities:** Hands-on exploration, guided practice, checklist completion
        **Progress Check:** Simple quiz with visual answer choices
        
        ---
        
        ### Module 2️⃣: Building Core Skills
        **Duration:** 4 lessons = 3 hours
        
        **Topics Covered:**
        - Fundamental techniques
        - Step-by-step processes
        - Common misconceptions clarified
        - Troubleshooting basics
        
        **Key Teaching Strategies:**
        - Use visual step-by-step guides
        - Provide written instructions AND demonstrations
        - Build in practice time with immediate feedback
        - Use social stories for difficult concepts
        - Offer choice where possible
        
        ---
        
        ### Module 3️⃣: Hands-On Practice
        **Duration:** 4 lessons = 3 hours
        
        **Topics Covered:**
        - Guided practice activities
        - Scaffolded exercises
        - Problem-solving scenarios
        - Real-world applications
        
        **Interactive Activities:**
        - Digital simulations
        - Physical manipulatives
        - Video-based learning
        - Audio descriptions
        - Kinesthetic activities
        
        **Assessment Methods:**
        - Observation checklists
        - Portfolio collections
        - Performance demonstrations
        - Quiz with immediate feedback
        
        ---
        
        ### Module 4️⃣: Advanced Concepts
        **Duration:** 4 lessons = 3 hours
        
        **Topics Covered:**
        - Deeper understanding
        - Complex applications
        - Synthesis and analysis
        - Creative problem-solving
        
        **Support Strategies:**
        - Explicit teaching of relationships between concepts
        - Visual graphic organizers
        - Cognitive load management
        - Metacognitive reflection prompts
        
        ---
        
        ### Module 5️⃣: Integration & Mastery
        **Duration:** 4 lessons = 3 hours
        
        **Topics Covered:**
        - Review and consolidation
        - Culminating projects
        - Personal applications
        - Future pathways
        
        **Project Options:**
        - Create a presentation
        - Produce a how-to guide
        - Design a solution to a problem
        - Teach someone else
        - Create a portfolio piece
        
        ---
        
        ## Teaching Tips & Autism-Friendly Strategies
        
        ### Sensory Considerations
        - ✓ Quiet learning spaces when possible
        - ✓ Minimize visual clutter
        - ✓ Use consistent color schemes
        - ✓ Provide fidget tools for regulation
        - ✓ Allow standing/movement options
        - ✓ Use headphones for audio if needed
        
        ### Communication Strategies
        - ✓ Use clear, literal language
        - ✓ Provide written as well as verbal instructions
        - ✓ Use visual supports (pictures, diagrams, charts)
        - ✓ Allow processing time - don't rush responses
        - ✓ Accept alternative communication methods
        - ✓ Check understanding frequently
        
        ### Social & Emotional Support
        - ✓ Create predictable routines
        - ✓ Provide transition warnings
        - ✓ Use social stories for new situations
        - ✓ Celebrate effort and progress
        - ✓ Build in breaks and movement
        - ✓ Offer choices and autonomy
        
        ### Special Considerations
        **Common Challenges:**
        - Challenge: Difficulty with transitions
          Solution: Use visual timers, countdown warnings, consistent routines
        
        - Challenge: Sensory sensitivities
          Solution: Modify environment, provide alternatives, validate needs
        
        - Challenge: Understanding abstract concepts
          Solution: Use concrete examples, visual representations, real objects
        
        - Challenge: Executive function difficulties
          Solution: Break into smaller steps, use checklists, provide scaffolding
        
        ---
        
        ## Resources & Materials
        
        **Printable Resources:**
        - Visual lesson guides
        - Step-by-step instruction sheets
        - Quiz templates
        - Progress tracking charts
        - Social story templates
        - Visual schedules
        
        **Recommended Materials:**
        - Videos demonstrating key concepts
        - Interactive digital tools
        - Real objects for hands-on learning
        - Audio descriptions
        - Simplified text versions
        
        **Extension Activities** (for advanced learners):
        - Research projects
        - Peer teaching opportunities
        - Real-world application projects
        - Creative extensions
        - Leadership roles
        
        ---
        
        ## Assessment & Progress Tracking
        
        **Ongoing Assessment Methods:**
        - Observation checklists
        - Daily/weekly check-ins
        - Portfolio collection
        - Performance demonstrations
        - Self-reflection prompts
        
        **Quiz Questions** (with multiple choice, visual, and short answer options):
        1. What is the main purpose of {topic}?
        2. How does {topic} apply to real life?
        3. What are the key steps in {topic}?
        4. Create your own example of {topic}
        
        **Progress Indicators:**
        - ✓ Completes lessons with increased independence
        - ✓ Demonstrates understanding in various ways
        - ✓ Applies knowledge to new situations
        - ✓ Engages with content appropriately
        - ✓ Shares learning with others
        
        ---
        
        ## Success Looks Like
        - Student can explain {topic} in their own words
        - Student can apply concepts to real situations
        - Student feels confident and informed
        - Student can teach someone else
        - Student is ready for next level
        
        {"(Fallback Course - AI Generation Not Available)" if autism_level else ""}
        """
        
        return {
            "id": int(id(topic) % 10000),
            "title": f"📚 {topic.title()} - Comprehensive Course",
            "description": f"Detailed, autism-friendly course on {topic} for age {age} with {autism_level} support",
            "content": fallback_content,
            "detailed_content": fallback_content,
            "level": "intermediate" if autism_level == "moderate" else "beginner" if autism_level == "severe" else "advanced",
            "category": topic,
            "duration": "4-6 weeks",
            "modules": 5,
            "lessons_per_module": 4,
            "autism_friendly": True,
            "success": True,
            "icon": "📚",
            "fallback": True,
            "includes": {
                "detailed_lessons": True,
                "learning_objectives": True,
                "visual_supports": True,
                "interactive_activities": True,
                "teacher_notes": True,
                "sensory_considerations": True,
                "quiz_assessments": True,
                "progress_tracking": True
            }
        }
    
    async def generate_teacher_guidance(self, emotion_data: Dict, attention_data: Dict) -> Dict:
        """Generate teacher guidance based on student behavior"""
        prompt = f"""
        Analyze this autistic student's learning session data and provide teacher guidance:
        
        Emotions detected: {emotion_data}
        Attention levels: {attention_data}
        
        Provide:
        1. Key observations
        2. Recommended teaching strategies
        3. Sensory adjustments
        4. Communication approaches
        5. Next steps
        
        Keep it practical and autism-specific.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return {"guidance": response.text, "success": True}
        except Exception as e:
            return {
                "guidance": "Continue with structured visual supports and predictable routines.",
                "success": False,
                "error": str(e)
            }
    
    async def generate_voice_feedback(self, emotion: str, context: str) -> str:
        """Generate context-aware voice feedback"""
        prompt = f"""
        Generate a short, empathetic response (1-2 sentences) for an autistic child who is feeling {emotion}.
        Context: {context}
        
        Make it supportive, clear, and autism-friendly. Avoid complex language.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            # Fallback responses
            fallbacks = {
                "angry": "I understand you're feeling frustrated. Let's take a break together.",
                "sad": "It's okay to feel sad. I'm here to help you.",
                "confused": "That's okay! Let's try this in a different way.",
                "happy": "I'm so glad you're enjoying this!",
                "surprised": "That was surprising! Let's explore more.",
                "neutral": "You're doing great. Keep going!"
            }
            return fallbacks.get(emotion, "You're doing well. Keep trying!")

# Singleton instance
_ai_assistant = None

def get_ai_assistant() -> AIAssistant:
    """Get AI assistant singleton"""
    global _ai_assistant
    if _ai_assistant is None:
        _ai_assistant = AIAssistant()
    return _ai_assistant

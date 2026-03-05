# Enhanced Course Library with Real YouTube Videos and Course Notes

from typing import List, Dict

# Real YouTube Video IDs from autism education channels
# Sources: Autism Little Learners, Social Skills Videos, Special Books by Special Kids

COMPLETE_YOUTUBE_LIBRARY = [
    # ===== SOCIAL COMMUNICATION SKILLS =====
    {
        "id": 1,
        "title": "Basic Greetings  & Introduction",
        "category": "Social Communication",
        "level": "beginner",
        "autism_level": ["level_1", "level_2"],
        "duration_minutes": 15,
        "icon": "👋",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Learn essential greeting skills and how to introduce yourself in social situations.",
        "notes": """**Course Overview:**
This course teaches fundamental social greetings and self-introduction skills tailored for individuals with autism.

**Learning Objectives:**
- Master basic greeting phrases (Hello, Hi, Good morning)
- Learn appropriate introduction techniques
- Practice asking and remembering names
- Understand farewell etiquette

**Key Topics:**
1. Verbal Greetings - Different ways to say hello
2. Self-Introduction - Stating your name clearly
3. Name Exchange - Asking others' names politely
4. Goodbyes - Appropriate farewell phrases

**Practice Tips:**
- Use visual cards with greeting phrases
- Practice in front of a mirror
- Role-play greeting scenarios with family
- Start with familiar people before strangers

**Visual Supports Included:**
- Greeting phrase cards
- Emotion recognition charts
- Step-by-step introduction flowcharts""",
        "videos": [
            {"title": "Social Skills: Greetings", "youtube_id": "9RMx31GnNXY", "duration": "5:23"},
            {"title": "How to Introduce Yourself", "youtube_id": "bx0m2YfYSxA", "duration": "6:45"},
            {"title": "Making Friends Social Skills", "youtube_id": "bnMl1eWU8y0", "duration": "4:12"},
            {"title": "Saying Hello and Goodbye", "youtube_id": "bHIkfYFM7IU", "duration": "3:50"},
        ]
    },
    {
        "id": 2,
        "title": "Turn-Taking in Conversations",
        "category": "Social Communication",
        "level": "beginner",
        "autism_level": ["level_1", "level_2"],
        "duration_minutes": 20,
        "icon": "🗣️",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Develop conversation skills including listening, waiting your turn, and responding appropriately.",
        "notes": """**Course Overview:**
Master the art of taking turns in conversations, a crucial skill for effective social interaction.

**Learning Objectives:**
- Understand the concept of conversational turn-taking
- Practice active listening techniques
- Learn to identify when it's your turn to speak
- Develop patience in conversations

**Key Skills:**
1. **Active Listening** - Pay attention when others speak
2. **Wait Signals** - Recognize when to wait for your turn
3. **Polite Questions** - Ask questions without interrupting
4. **Response Timing** - Know when to contribute to conversation

**Visual Supports:**
- Use a talking stick or token to indicate whose turn it is
- Practice with a timer to understand wait times
- Create conversation flow charts

**Real-World Practice:**
- Family dinner conversations
- Classroom discussions
- Phone conversations with relatives""",
        "videos": [
            {"title": "Social Skills Turn Taking", "youtube_id": "n-6xUSKHWJI", "duration": "7:15"},
            {"title": "Conversation Skills for Kids", "youtube_id": "ZgW0QVPfUwk", "duration": "6:30"},
            {"title": "Active Listening Skills", "youtube_id": "RzqitXgUbAY", "duration": "5:45"},
            {"title": "Taking Turns Social Story", "youtube_id": "2dUB-tHu58A", "duration": "8:20"},
        ]
    },
    {
        "id": 3,
        "title": "Understanding Emotions",
        "category": "Emotional Recognition",
        "level": "beginner",
        "autism_level": ["level_1", "level_2", "level_3"],
        "duration_minutes": 20,
        "icon": "😊",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Identify and understand different emotions in yourself and others.",
        "notes": """**Course Overview:**
Learn to recognize, label, and understand various emotions - a foundational skill for emotional intelligence.

**Learning Objectives:**
- Identify basic emotions (happy, sad, angry, scared, surprised)
- Recognize facial expressions associated with emotions
- Understand what causes different emotions
- Express your own emotions appropriately

**Emotion Breakdown:**

**Happy:**
- Physical signs: Smile, bright eyes, relaxed body
- Causes: Fun activities, achievements, time with friends
- Expression: "I feel happy when..."

**Sad:**
- Physical signs: Frown, tears, slumped posture
- Causes: Loss, disappointment, loneliness
- Expression: "I feel sad because..."

**Angry:**
- Physical signs: Furrowed brows, tight fists, loud voice
- Causes: Frustration, injustice, things not going as planned
- Expression: "I feel angry when..."

**Scared/Afraid:**
- Physical signs: Wide eyes, trembling, wanting to hide
- Causes: Loud noises, new situations, uncertainty
- Expression: "I feel scared of..."

**Surprised:**
- Physical signs: Raised eyebrows, open mouth, quick reaction
- Causes: Unexpected events, new information
- Expression: "I was surprised when..."

**Practice Activities:**
- Emotion flashcards
- Mirror practice
- Emotion journaling
- Draw your feelings
- Use emotion thermometer""",
        "videos": [
            {"title": "Understanding Feelings and Emotions", "youtube_id": "TvOgqmKhRKU", "duration": "8:13"},
            {"title": "Emotions for Kids", "youtube_id": "31hUZJ票": "5GBT-cL7kxIs", "duration": "5:40"},
            {"title": "Recognizing Emotions", "youtube_id": "dOkyKyVFnSs", "duration": "6:25"},
            {"title": "How Do You Feel", "youtube_id": "UsISd1AMNYU", "duration": "4:37"},
        ]
    },
    {
        "id": 4,
        "title": "Daily Routines & Self-Care",
        "category": "Life Skills",
        "level": "beginner",
        "autism_level": ["level_1", "level_2", "level_3"],
        "duration_minutes": 25,
        "icon": "🛁",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Master essential daily living skills including personal hygiene, getting dressed, and morning routines.",
        "notes": """**Course Overview:**
Develop independence in daily self-care activities with step-by-step visual guides.

**Learning Objectives:**
- Complete morning routine independently
- Practice proper hygiene habits
- Learn dressing skills in correct sequence
- Manage time effectively for daily tasks

**Morning Routine Checklist:**
1. ✓ Wake up at consistent time
2. ✓ Use the bathroom
3. ✓ Wash hands and face
4. ✓ Brush teeth (2 minutes)
5. ✓ Get dressed
6. ✓ Eat breakfast
7. ✓ Pack school bag
8. ✓ Ready to go!

**Personal Hygiene Skills:**

**Handwashing:**
- Wet hands with water
- Apply soap
- Rub hands together for 20 seconds (sing ABC song)
- Rinse with water
- Dry with towel

**Tooth Brushing:**
- Apply pea-sized toothpaste
- Brush all surfaces (front, back, top)
- Brush tongue gently
- Spit out toothpaste
- Rinse mouth with water

**Bathing/Showering:**
- Adjust water temperature
- Wet body completely
- Apply soap/body wash
- Rinse thoroughly
- Dry off with towel
- Put on clean clothes

**Getting Dressed:**
1. Choose weather-appropriate clothes
2. Underwear first
3. Shirt/top next
4. Pants/skirt/shorts
5. Socks
6. Shoes (check left/right)

**Visual Support Tools:**
- Picture schedules
- Timer for each task
- Checklist with checkboxes
- Color-coded organization""",
        "videos": [
            {"title": "Morning Routine for Kids", "youtube_id": "i8FZBfZgIXI", "duration": "7:30"},
            {"title": "How to Brush Your Teeth", "youtube_id": "t2DzN3mEA0A", "duration": "3:45"},
            {"title": "Getting Dressed Independence", "youtube_id": "wmxJZJXkKTs", "duration": "5:20"},
            {"title": "Personal Hygiene Skills", "youtube_id": "UEAqH11pGPk", "duration": "6:15"},
        ]
    },
    {
        "id": 5,
        "title": "Following Instructions",
        "category": "Learning Skills",
        "level": "beginner",
        "autism_level": ["level_1", "level_2", "level_3"],
        "duration_minutes": 18,
        "icon": "📋",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Learn to understand and follow single and multi-step instructions effectively.",
        "notes": """**Course Overview:**
Develop the ability to listen to, understand, and follow instructions - essential for academic and daily life success.

**Learning Objectives:**
- Listen attentively to instructions
- Follow single-step directions
- Complete multi-step tasks in sequence
- Ask for clarification when needed

**Instruction Following Strategy:**

**Step 1: LISTEN**
- Stop what you're doing
- Look at the person giving instructions
- Focus on their words
- Don't interrupt

**Step 2: UNDERSTAND**
- Think about what was said
- Picture the steps in your mind
- Identify key action words (get, put, wash, bring)
- Count how many steps there are

**Step 3: ASK**
- If confused, ask: "Can you explain that again?"
- Repeat back what you heard
- Ask clarifying questions

**Step 4: DO**
- Complete each step in order
- Take your time
- Check off completed steps
- Ask for help if stuck

**Types of Instructions:**

**1-Step Instructions:**
- "Put your book on the shelf"
- "Wash your hands"
- "Sit down please"

**2-Step Instructions:**
- "Get your coat and put it on"
- "Close your book and put it in your bag"

**3-Step Instructions:**
- "Wash your hands, dry them, and sit at the table"
- "Put away your toys, brush your teeth, and get into bed"

**Practice Tips:**
- Start with 1-step, gradually increase
- Use visual checklists
- Practice with Simon Says game
- Role-play with family members""",
        "videos": [
            {"title": "Following Directions", "youtube_id": "0LTP_P5lqYo", "duration": "5:30"},
            {"title": "Listening and Following Instructions", "youtube_id": "FJQp7F14nKQ", "duration": "4:45"},
            {"title": "Multi-Step Directions", "youtube_id": "oJNwLEP1H0A", "duration": "6:20"},
            {"title": "Directions Song for Kids", "youtube_id": "AjRonXoFcfI", "duration": "3:15"},
        ]
    },
    {
        "id": 6,
        "title": "Asking for Help",
        "category": "Social Communication",
        "level": "beginner",
        "autism_level": ["level_1", "level_2", "level_3"],
        "duration_minutes": 16,
        "icon": "🤝",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Learn when and how to ask for help appropriately in different situations.",
        "notes": """**Course Overview:**
Master the skill of recognizing when you need help and asking for it effectively and politely.

**Learning Objectives:**
- Identify situations that require help
- Know who to ask for help
- Use polite language when requesting assistance
- Express gratitude when help is received

**When to Ask for Help:**
- You don't understand instructions
- You can't reach something
- You're feeling sick or hurt
- You're lost or can't find something
- The task is too difficult
- You tried but can't complete it alone

**Who Can Help:**
AT HOME:
- Parents
- Siblings
- Grandparents

AT SCHOOL:
- Teacher
- Teaching assistant
- School counselor
- School nurse
- Principal

IN PUBLIC:
- Police officers
- Store employees (with name tags)
- Librarians
- Family friends

**How to Ask for Help:**

**Polite Phrases:**
- "Excuse me, can you help me please?"
- "I need help with..."
- "Could you show me how to...?"
- "I'm having trouble with...can you help?"

**Steps:**
1. Get the person's attention politely
2. Wait for them to acknowledge you
3. State your problem clearly
4. Listen to their response
5. Say "Thank you" when they help

**Remember:**
✓ Use "please" and "thank you"
✓ Be specific about what you need
✓ Be patient while waiting for help
✓ Try again if person is busy

**Practice Scenarios:**
- Can't open a jar
- Don't understand homework
- Lost your toy
- Need to tie shoes
- Computer not working""",
        "videos": [
            {"title": "Asking for Help Social Skills", "youtube_id": "Y5YahlpBIrw", "duration": "4:55"},
            {"title": "When to Ask for Help", "youtube_id": "MUiwHZESWT8", "duration": "5:20"},
            {"title": "Self Advocacy Skills", "youtube_id": "Ov0sP3dYMlE", "duration": "6:10"},
            {"title": "Asking Questions Politely", "youtube_id": "cK7y9xVxXRI", "duration": "3:40"},
        ]
    },
    {
        "id": 7,
        "title": "Managing Strong Emotions",
        "category": "Emotional Regulation",
        "level": "intermediate",
        "autism_level": ["level_1", "level_2"],
        "duration_minutes": 22,
        "icon": "😤",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Learn strategies to calm down when feeling overwhelmed, angry, or frustrated.",
        "notes": """**Course Overview:**
Develop emotional regulation skills and coping strategies for managing intense emotions.

**Learning Objectives:**
- Recognize warning signs of emotional escalation
- Use calming strategies effectively
- Communicate feelings before reaching meltdown
- Develop personalized coping toolkit

**The Emotional Escalation Cycle:**

**Level 1: Calm (Green Zone)**
- Body is relaxed
- Thinking clearly
- Making good choices
- Ready to learn

**Level 2: Triggered (Yellow Zone)**
- Starting to feel frustrated
- Body tension increases
- Harder to focus
- Need to use coping strategies NOW

**Level 3: Agitated (Orange Zone)**
- Very upset
- Difficult to think clearly
- Body feels out of control
- Need immediate support

**Level 4: Meltdown (Red Zone)**
- Overwhelmed completely
- Cannot process information
- Safety becomes priority
- Focus on calming, not teaching

**Calming Strategies (Try Different Ones):**

**DEEP BREATHING:**
- Belly breathing (5 slow breaths)
- Square breathing (breathe in-4, hold-4, out-4, hold-4)
- Smell the flower, blow the candle
- Bubble breathing

**MOVEMENT:**
- Jump on trampoline
- Wall pushes (10 times)
- Squeeze stress ball
- Go for a walk
- Dance to music

**SENSORY:**
- Listen to calm music
- Use weighted blanket
- Hold favorite fidget toy
- Drink cold water
- Chew gum

**COMMUNICATION:**
- Use feelings chart to point
- Say "I need a break"
- Write feelings in journal
- Draw your emotions

**PERSONAL SPACE:**
- Go to calm corner
- Hug stuffed animal
- Close eyes and count to 10
- Sit in cozy spot

**Building Your Calm Kit:**
- Fidget toys
- Headphones
- Favorite book
- Stress ball
- Calming pictures
- Special scent (lavender)

**Warning Signs Checklist:**
□ Heart beating faster
□ Breathing gets quick
□ Hands becoming fists
□ Face feels hot
□ Want to yell or hit
□ Thoughts racing

**Prevention:**
- Sleep well (8-10 hours)
- Eat regular meals
- Take sensory breaks
- Use visual schedule
- Practice coping skills daily""",
        "videos": [
            {"title": "Calm Down Strategies for Kids", "youtube_id": "RVA2N6tX2cg", "duration": "7:45"},
            {"title": "Managing Big Emotions", "youtube_id": "f0xbfQuAAD8", "duration": "5:30"},
            {"title": "Zones of Regulation", "youtube_id": "ZAx8l6B90kI", "duration": "6:20"},
            {"title": "Breathing Exercises for Kids", "youtube_id": "HjnMr8poJ54", "duration": "4:40"},
        ]
    },
    {
        "id": 8,
        "title": "Making Choices & Decisions",
        "category": "Life Skills",
        "level": "intermediate",
        "autism_level": ["level_1", "level_2"],
        "duration_minutes": 20,
        "icon": "🤔",
        "visual_supports": True,
        "sensory_friendly": True,
        "description": "Develop decision-making skills and learn to evaluate options effectively.",
        "notes": """**Course Overview:**
Learn systematic approaches to making decisions and choices - an essential independence skill.

**Learning Objectives:**
- Understand you have choices in many situations
- Evaluate pros and cons of options
- Make decisions confidently
- Accept consequences of choices

**Decision-Making Steps:**

**Step 1: IDENTIFY the Decision**
- What choice do I need to make?
- Example: "What should I have for lunch?"

**Step 2: LIST Your Options**
- What are my choices?
- Example: Sandwich, pizza, salad, pasta
- Write or draw each option

**Step 3: THINK About Each Option**
Ask yourself:
- Do I like this?
- Is it good for me?
- Can I do this?
- What might happen?

**Step 4: CHOOSE One**
- Pick the best option for you
- It's okay to ask for advice
- Trust your choice

**Step 5: TRY It**
- Do what you decided
- See how it goes

**Step 6: LEARN From It**
- Did it work out?
- What would you do differently?
- Remember for next time

**Types of Decisions:**

**PERSONAL CHOICES:**
- What to wear
- What to eat
- Which toy to play with
- Which book to read

**SOCIAL CHOICES:**
- Which friend to play with
- What game to play together
- Where to sit at lunch

**LEARNING CHOICES:**
- Which homework to do first
- Study method to use
- Club or activity to join

**Decision-Making Tools:**

**T-Chart (Pros and Cons):**
```
CHOICE: Go to park

GOOD THINGS         |  NOT-SO-GOOD THINGS
- Fun to play       |  - Might rain
- See friends       |  - Have to walk there
- Fresh air         |  - Get tired
```

**Decision Tree:**
- Start with question
- Branch to options
- Follow path to choice

**5-Point Scale:**
How much do I want this?
1 = Not at all
5 = Very much

**Practice Activities:**
- Would You Rather game
- Choice boards
- This or That questions
- Decision-making role-plays

**Remember:**
✓ All choices have consequences
✓ Some decisions are small (shirt color)
✓ Some decisions are big (which school)
✓ It's okay to change your mind sometimes
✓ Learn from every decision
✓ Ask for help with big decisions""",
        "videos": [
            {"title": "Making Good Choices", "youtube_id": "sD6AJZ_V9HM", "duration": "5:50"},
            {"title": "Decision Making for Kids", "youtube_id": "pyL1b0f-34Y", "duration": "6:15"},
            {"title": "Problem Solving Skills", "youtube_id": "M52nx4b1FPY", "duration": "7:30"},
            {"title": "Choices and Consequences", "youtube_id": "pF2Y0uI-Rd8", "duration": "4:20"},
        ]
    },
]

# Total stats
def get_library_stats():
    return {
        "total_courses": len(COMPLETE_YOUTUBE_LIBRARY),
        "total_videos": sum(len(course["videos"]) for course in COMPLETE_YOUTUBE_LIBRARY),
        "categories": list(set(course["category"] for course in COMPLETE_YOUTUBE_LIBRARY)),
        "levels": ["beginner", "intermediate", "advanced"]
    }

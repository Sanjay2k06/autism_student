'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { HiddenEmotionDetector } from '@/components'

interface CourseDetail {
  id: number
  title: string
  description: string
  category?: string
  level?: string
  icon?: string
  modules?: number
  duration?: string
  visual_supports?: boolean
  sensory_friendly?: boolean
  videos?: Array<{
    id?: string
    title: string
    url?: string
    youtube_id?: string
  }>
  notes?: string
  official_resource_url?: string
  content?: string
}

const OFFICIAL_BY_CATEGORY: Record<string, string> = {
  'Social Communication': 'https://www.autismspeaks.org/social-skills-and-autism',
  'Emotional Recognition': 'https://www.understood.org/en/articles/helping-kids-with-autism-identify-and-express-feelings',
  'Daily Routines': 'https://www.cdc.gov/autism/treatment/index.html',
  'Sensory Integration': 'https://www.autismspeaks.org/sensory-issues',
  'Problem Solving': 'https://www.autism.org.uk/advice-and-guidance/topics/behaviour'
}

function withCourseGuidance(course: CourseDetail): CourseDetail {
  const category = course.category || 'General'
  return {
    ...course,
    official_resource_url: course.official_resource_url || OFFICIAL_BY_CATEGORY[category] || 'https://www.autismspeaks.org',
    notes:
      course.notes ||
      `Course Guidance\n\nStudents: Learn in short sessions and practice after each video.\nParents: Support daily practice with visual cues and encouragement.\nTeachers: Break tasks into steps and give immediate feedback.\n\nUse the official guide link for trusted reference materials.`
  }
}

export default function CourseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string
  const user = useAuthStore((state) => state.user)
  
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [emotionStats, setEmotionStats] = useState<any>({})
  const [selectedVideo, setSelectedVideo] = useState<number>(0)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchCourseDetail()
  }, [user, courseId, router])

  const fetchCourseDetail = async () => {
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
      const response = await fetch(
        `${apiBase}/api/courses/course/${courseId}`
      )
      if (response.ok) {
        const data = await response.json()
        setCourse(withCourseGuidance(data.course || data))
      } else {
        // Fallback mock data if endpoint doesn't exist
        setCourse(withCourseGuidance(generateMockCourse(parseInt(courseId))))
      }
    } catch (error) {
      console.error('Failed to fetch course:', error)
      setCourse(withCourseGuidance(generateMockCourse(parseInt(courseId))))
    } finally {
      setLoading(false)
    }
  }

  const generateMockCourse = (id: number): CourseDetail => {
    const mockCourses: Record<number, CourseDetail> = {
      1: {
        id: 1,
        title: 'Social Communication Skills',
        description: 'Learn how to communicate effectively with peers and adults. This course covers verbal and non-verbal communication, turn-taking in conversations, understanding social cues, and developing meaningful relationships.',
        category: 'Communication',
        level: 'beginner',
        icon: '💬',
        modules: 12,
        duration: '6 weeks',
        visual_supports: true,
        sensory_friendly: true,
        videos: [
          {
            id: '1',
            title: 'Understanding Social Cues',
            youtube_id: 'dQw4w9WgXcQ'
          },
          {
            id: '2',
            title: 'Turn-Taking in Conversations',
            youtube_id: 'jNQXAC9IVRw'
          },
          {
            id: '3',
            title: 'Making Friends',
            youtube_id: '9bZkp7q19f0'
          }
        ],
        content: 'This comprehensive course helps students understand the nuances of social interaction and develop better communication skills.'
      },
      2: {
        id: 2,
        title: 'Emotional Recognition',
        description: 'Understanding and recognizing different emotions in yourself and others. Learn to identify emotional expressions, understand emotional responses, and develop emotional awareness.',
        category: 'Emotions',
        level: 'beginner',
        icon: '🎭',
        modules: 8,
        duration: '4 weeks',
        visual_supports: true,
        sensory_friendly: true,
        videos: [
          {
            id: '1',
            title: 'Basic Emotions',
            youtube_id: 'dQw4w9WgXcQ'
          },
          {
            id: '2',
            title: 'Reading Facial Expressions',
            youtube_id: 'jNQXAC9IVRw'
          }
        ],
        content: 'Learn to recognize and understand emotions, building emotional intelligence.'
      },
      3: {
        id: 3,
        title: 'Daily Routines & Independence',
        description: 'Building skills for daily living activities. Master personal care routines, time management, organization, and independence in self-care.',
        category: 'Life Skills',
        level: 'intermediate',
        icon: '📅',
        modules: 16,
        duration: '8 weeks',
        visual_supports: true,
        sensory_friendly: true,
        videos: [
          {
            id: '1',
            title: 'Morning Routine',
            youtube_id: 'dQw4w9WgXcQ'
          },
          {
            id: '2',
            title: 'Time Management',
            youtube_id: 'jNQXAC9IVRw'
          }
        ],
        content: 'Develop independence and self-care skills with structured routines.'
      }
    }
    return mockCourses[id] || mockCourses[1]
  }

  const handleStartSession = async () => {
    try {
      const isDemoMode = user?.email?.includes('local.dev')
      
      if (isDemoMode) {
        // Create session directly for demo
        setSessionId(Math.floor(Math.random() * 10000))
        setIsSessionActive(true)
      } else {
        // Call backend to create session
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
        const response = await fetch(`${apiBase}/api/learning/sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            course_id: courseId,
            title: `${course?.title} - Session`,
            content: 'Course learning session'
          })
        })
        
        if (response.ok) {
          const data = await response.json()
          setSessionId(data.id)
          setIsSessionActive(true)
        }
      }
    } catch (error) {
      console.error('Failed to start session:', error)
    }
  }

  const handleEndSession = () => {
    setIsSessionActive(false)
    setSessionId(null)
  }

  const handleEmotionDetected = (emotion: string, confidence: number) => {
    setEmotionStats((prev: any) => ({
      ...prev,
      lastEmotion: emotion,
      lastConfidence: confidence,
      detections: (prev.detections || 0) + 1
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-accent-gold mx-auto"></div>
          <p className="text-text-secondary mt-4">Loading course...</p>
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary">Course not found</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-6 py-2 bg-accent-gold text-primary-dark rounded-lg font-semibold"
          >
            Back to Courses
          </button>
        </div>
      </div>
    )
  }

  const emotionEmoji: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    neutral: '😐',
    surprised: '😮',
    confused: '😕',
    calm: '😌',
    excited: '🤩'
  }

  const videos = course.videos || []

  return (
    <div className="min-h-screen py-8">
      {/* Hidden Emotion Detector */}
      {isSessionActive && (
        <HiddenEmotionDetector
          sessionId={sessionId}
          isActive={isSessionActive}
          onEmotionDetected={handleEmotionDetected}
        />
      )}

      <div className="max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <motion.button
          onClick={() => router.back()}
          className="mb-6 px-4 py-2 text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 rounded-lg transition"
          whileHover={{ x: -5 }}
        >
          ← Back to Courses
        </motion.button>

        {/* Course Header */}
        <motion.div
          className="card-gold mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start gap-6">
            <div className="text-6xl">{course.icon || '📚'}</div>
            <div className="flex-1">
              <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">
                {course.title}
              </h1>
              <p className="text-text-secondary text-lg mb-4">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-3 mb-4">
                {course.modules && (
                  <span className="px-3 py-1 bg-primary-darker rounded-full text-sm text-accent-gold-light">
                    📖 {course.modules} modules
                  </span>
                )}
                {course.duration && (
                  <span className="px-3 py-1 bg-primary-darker rounded-full text-sm text-accent-gold-light">
                    ⏱️ {course.duration}
                  </span>
                )}
                {course.level && (
                  <span className="px-3 py-1 bg-primary-darker rounded-full text-sm text-accent-gold-light">
                    📊 {course.level}
                  </span>
                )}
              </div>
              <div className="flex gap-2 text-sm text-text-secondary">
                {course.visual_supports && <span>✓ Visual Supports</span>}
                {course.sensory_friendly && <span>✓ Sensory Friendly</span>}
              </div>
              {course.official_resource_url && (
                <a
                  href={course.official_resource_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-4 px-4 py-2 rounded-lg bg-accent-gold text-primary-dark font-semibold hover:opacity-90 transition"
                >
                  Open Official Learning Guide
                </a>
              )}
            </div>
          </div>

          {/* Session Control */}
          <motion.div className="mt-6 pt-6 border-t border-accent-gold border-opacity-20">
            {!isSessionActive ? (
              <motion.button
                onClick={handleStartSession}
                className="px-8 py-3 bg-gradient-to-r from-accent-gold to-accent-gold-light text-primary-dark font-bold rounded-lg hover:shadow-lg hover:shadow-accent-gold/50 transition"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🎬 Start Learning Session
              </motion.button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-3 h-3 bg-green-500 rounded-full"
                  />
                  <span className="text-green-400 font-semibold">Session Active - Emotion Detection Running</span>
                </div>
                <motion.button
                  onClick={handleEndSession}
                  className="px-8 py-3 bg-red-500 bg-opacity-20 text-red-400 font-bold rounded-lg hover:bg-opacity-30 transition"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  End Session
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>

        {course.notes && (
          <motion.div
            className="card-gold mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-2xl font-serif font-bold text-accent-gold mb-4">Course Notes & Guidance</h2>
            <div className="text-text-secondary whitespace-pre-line leading-7">{course.notes}</div>
          </motion.div>
        )}

        {/* Emotion Stats Display */}
        {isSessionActive && emotionStats && emotionStats.lastEmotion && (
          <motion.div
            className="card-gold mb-8 bg-gradient-to-r from-primary-dark to-primary-darker"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3 className="text-xl font-serif font-bold text-accent-gold mb-4">
              📊 Current Emotion Detection
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-5xl mb-2">
                  {emotionEmoji[emotionStats.lastEmotion] || '😐'}
                </div>
                <p className="text-text-secondary text-sm">Current</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-accent-gold">
                  {(emotionStats.lastConfidence * 100).toFixed(1)}%
                </p>
                <p className="text-text-secondary text-sm">Confidence</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-accent-gold">
                  {emotionStats.detections || 0}
                </p>
                <p className="text-text-secondary text-sm">Detections</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Video Section */}
        {videos.length > 0 && (
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-gold mb-6">
              <h2 className="text-3xl font-serif font-bold text-accent-gold mb-6">
                📹 Course Videos
              </h2>

              {/* Video Player */}
              <div className="mb-6">
                <div className="relative w-full aspect-video bg-primary-darker rounded-lg overflow-hidden border-2 border-accent-gold border-opacity-20 mb-4">
                  {videos[selectedVideo]?.youtube_id ? (
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${videos[selectedVideo].youtube_id}?autoplay=1`}
                      title={videos[selectedVideo]?.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-text-secondary">Video unavailable</p>
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-text-primary mb-2">
                  {videos[selectedVideo]?.title}
                </h3>

                {isSessionActive && (
                  <p className="text-sm text-green-400 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-green-400 rounded-full"></span>
                    Emotions being detected while watching
                  </p>
                )}
              </div>

              {/* Video Playlist */}
              {videos.length > 1 && (
                <div className="space-y-2">
                  <p className="text-text-secondary text-sm mb-3">More videos in this course:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {videos.map((video, index) => (
                      <motion.button
                        key={video.id || index}
                        onClick={() => setSelectedVideo(index)}
                        className={`p-4 rounded-lg transition text-left ${
                          selectedVideo === index
                            ? 'bg-accent-gold bg-opacity-20 border border-accent-gold'
                            : 'bg-primary-darker border border-accent-gold border-opacity-20 hover:border-opacity-40'
                        }`}
                        whileHover={{ scale: 1.02 }}
                      >
                        <p className="font-semibold text-text-primary">{video.title}</p>
                        <p className="text-text-secondary text-sm">Video {index + 1} of {videos.length}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Course Content */}
        {course.content && (
          <motion.div
            className="card-gold"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-serif font-bold text-accent-gold mb-4">
              📚 Course Details
            </h2>
            <p className="text-text-secondary leading-relaxed">
              {course.content}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

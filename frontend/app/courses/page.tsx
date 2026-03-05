'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { apiClient } from '@/lib/api-client'
import { CharacterHelper, CharacterMascot } from '@/components'
import GenerateCourseModal from '@/components/GenerateCourseModal'

const OFFICIAL_BY_CATEGORY: Record<string, string> = {
  'Social Communication': 'https://www.autismspeaks.org/social-skills-and-autism',
  'Emotional Recognition': 'https://www.understood.org/en/articles/helping-kids-with-autism-identify-and-express-feelings',
  'Daily Routines': 'https://www.cdc.gov/autism/treatment/index.html',
  'Sensory Integration': 'https://www.autismspeaks.org/sensory-issues',
  'Problem Solving': 'https://www.autism.org.uk/advice-and-guidance/topics/behaviour'
}

function enrichCourse(course: any) {
  const category = course?.category || 'General'
  return {
    ...course,
    duration: course?.duration || `${course?.duration_minutes || 20} min`,
    modules: course?.modules || (course?.videos?.length ?? 4),
    notes:
      course?.notes ||
      'Students: study one lesson at a time. Parents: support practice daily. Teachers: use step-by-step instruction and visual supports.',
    official_resource_url:
      course?.official_resource_url || OFFICIAL_BY_CATEGORY[category] || 'https://www.autismspeaks.org'
  }
}

export default function CoursesPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [courses, setCourses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null)
  const [teacherCourseTitle, setTeacherCourseTitle] = useState('')
  const [teacherCourseDesc, setTeacherCourseDesc] = useState('')
  const [teacherCourses, setTeacherCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLevel, setSelectedLevel] = useState('all')
  const [showAll, setShowAll] = useState(false)
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [generatedCourse, setGeneratedCourse] = useState<any>(null)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchCourses()
    fetchRoleData()
  }, [user, router])

  const fetchRoleData = async () => {
    if (!user) return
    try {
      if (user.role === 'parent') {
        const response = await apiClient.getParentStudents(user.email)
        const list = response.students || []
        setStudents(list)
        if (list.length > 0) setSelectedStudentId(list[0].id)
      }

      if (user.role === 'teacher') {
        const response = await apiClient.getTeacherStudents(user.email)
        const list = response.students || []
        setStudents(list)
        if (list.length > 0) setSelectedStudentId(list[0].id)

        const teacherCourseResponse = await apiClient.getTeacherCourses(user.email)
        setTeacherCourses(teacherCourseResponse.courses || [])
      }
    } catch (error) {
      console.error('Failed to load role data', error)
    }
  }

  const fetchCourses = async () => {
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
      const response = await fetch(`${apiBase}/api/courses/library?level=${selectedLevel === 'all' ? '' : selectedLevel}`)
      const data = await response.json()
      setCourses((data.courses || []).map(enrichCourse))
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      // Fallback to default courses
      setCourses([])
    } finally {
      setLoading(false)
    }
  }

  const filteredCourses = selectedLevel === 'all' 
    ? courses 
    : courses.filter(c => c.level === selectedLevel)

  const displayedCourses = showAll ? filteredCourses : filteredCourses.slice(0, 8)

  const assignCourseToStudent = async (courseId: number) => {
    if (!user || user.role !== 'parent' || !selectedStudentId) return
    try {
      await apiClient.parentAssignCourse({
        parent_email: user.email,
        student_id: selectedStudentId,
        course_id: courseId,
      })
      alert('Course assigned to student')
    } catch (error) {
      console.error('Failed to assign course', error)
    }
  }

  const createTeacherCourse = async () => {
    if (!user || user.role !== 'teacher' || !teacherCourseTitle || !teacherCourseDesc) return
    try {
      const response = await apiClient.createTeacherCourse({
        teacher_email: user.email,
        title: teacherCourseTitle,
        description: teacherCourseDesc,
        level: selectedLevel === 'all' ? 'beginner' : selectedLevel,
        student_id: selectedStudentId || undefined,
      })
      setTeacherCourses((prev) => [response.course, ...prev])
      setTeacherCourseTitle('')
      setTeacherCourseDesc('')
    } catch (error) {
      console.error('Failed to create teacher course', error)
    }
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Character Helper with Learning Tips */}
        <CharacterHelper
          character="doraemon"
          tips={[
            "Start with beginner courses if you're new to learning!",
            "Take breaks every 20 minutes to stay fresh and focused.",
            "Visual supports help you understand better - use pictures!",
            "Practice makes progress - don't worry about mistakes!",
            "Ask for help anytime - that's what friends are for!",
            "Celebrate small wins - every step counts!",
          ]}
        />

        {/* Header */}
        <motion.div
          className="mb-8 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">
            Learning Courses
          </h1>
          <p className="text-text-secondary">
            Autism-friendly structured learning paths with visual supports
          </p>
        </motion.div>

        {/* Filter */}
        <motion.div
          className="mb-8 flex gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`px-6 py-2 rounded-lg transition ${
                selectedLevel === level
                  ? 'bg-accent-gold text-primary-dark'
                  : 'bg-primary-darker text-text-secondary hover:bg-primary-dark'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </motion.div>

        {(user?.role === 'parent' || user?.role === 'teacher') && students.length > 0 && (
          <div className="card-gold mb-6">
            <label className="block text-text-secondary mb-2">
              {user.role === 'parent' ? 'Select Child' : 'Select Student'}
            </label>
            <select
              value={selectedStudentId || ''}
              onChange={(e) => setSelectedStudentId(Number(e.target.value))}
              className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary"
            >
              {students.map((student: any) => (
                <option key={student.id} value={student.id}>{student.name}</option>
              ))}
            </select>
          </div>
        )}

        {user?.role === 'teacher' && (
          <div className="card-gold mb-8">
            <h3 className="text-2xl font-serif font-bold text-accent-gold mb-4">Teacher Course Creator</h3>
            <div className="space-y-3">
              <input
                value={teacherCourseTitle}
                onChange={(e) => setTeacherCourseTitle(e.target.value)}
                placeholder="Course title"
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary"
              />
              <textarea
                value={teacherCourseDesc}
                onChange={(e) => setTeacherCourseDesc(e.target.value)}
                placeholder="Course description"
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary min-h-[100px]"
              />
              <button onClick={createTeacherCourse} className="btn-premium px-6 py-2">Create Course</button>
            </div>
            <div className="mt-4 text-sm text-text-secondary">
              {teacherCourses.length} teacher course(s) created
            </div>
          </div>
        )}

        {/* Courses Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-accent-gold mx-auto"></div>
            <p className="text-text-secondary mt-4">Loading courses...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedCourses.map((course, index) => (
              <motion.div
                key={course.id}
                className="card-gold hover:scale-105 transition-transform cursor-pointer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => router.push(`/courses/${course.id}`)}
              >
                <div className="text-5xl mb-4">{course.icon || '📚'}</div>
                <h3 className="text-xl font-serif font-bold text-accent-gold mb-2">
                  {course.title}
                </h3>
                <p className="text-text-secondary mb-4 line-clamp-2">
                  {course.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-primary-darker rounded-full text-sm text-accent-gold-light">
                    {course.duration}
                  </span>
                  <span className="px-3 py-1 bg-primary-darker rounded-full text-sm text-accent-gold-light">
                    {course.modules} modules
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-text-secondary">
                  {course.visual_supports && <span>✓ Visual Supports</span>}
                  {course.sensory_friendly && <span>✓ Sensory Friendly</span>}
                </div>
                <div className="mt-4">
                  {user?.role === 'parent' ? (
                    <motion.button
                      className="btn-premium w-full py-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        assignCourseToStudent(course.id)
                      }}
                    >
                      Assign to Child
                    </motion.button>
                  ) : (
                    <motion.button
                      className="btn-premium w-full py-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      View Course
                    </motion.button>
                  )}
                </div>
                {course.official_resource_url && (
                  <a
                    href={course.official_resource_url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 inline-block w-full text-center py-2 rounded-lg border border-accent-gold border-opacity-40 text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition"
                  >
                    Official Guide
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}
        {/* View More/Less Button */}
        {!loading && filteredCourses.length > 8 && (
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              onClick={() => setShowAll(!showAll)}
              className="px-8 py-3 bg-accent-gold text-primary-dark rounded-lg font-semibold hover:bg-accent-gold-light transition"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {showAll ? '← Show Less' : `View All Courses (${filteredCourses.length})`}
            </motion.button>
          </motion.div>
        )}
        {/* AI Course Generator */}
        <motion.div
          className="mt-12 card-gold bg-gradient-to-br from-primary-dark to-primary-darker"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-2xl font-serif font-bold text-accent-gold mb-4">
            🤖 AI Course Generator
          </h3>
          <p className="text-text-secondary mb-6">
            Generate custom autism-friendly courses using AI based on specific needs and interests
          </p>
          <button 
            onClick={() => setShowGenerateModal(true)}
            className="btn-premium px-8 py-3"
          >
            Generate Custom Course
          </button>
        </motion.div>

        {/* Generate Course Modal */}
        <GenerateCourseModal
          isOpen={showGenerateModal}
          onClose={() => setShowGenerateModal(false)}
          onSuccess={(course) => {
            setGeneratedCourse(course);
            setCourses([course, ...courses]);
          }}
        />
      </div>

      {/* Pikachu Mascot for Courses */}
      <CharacterMascot
        character="pikachu"
        position="right"
        size="lg"
        message="Choose a course and let's learn together!"
        showMessage={courses.length > 0}
        animation="wave"
      />
    </div>
  )
}

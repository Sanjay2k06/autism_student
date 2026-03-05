'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { apiClient } from '@/lib/api-client'

export default function ProfilePage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)

  const [loading, setLoading] = useState(true)
  const [onboardingProfile, setOnboardingProfile] = useState<any>(null)
  const [linkedStudents, setLinkedStudents] = useState<any[]>([])

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    const loadData = async () => {
      try {
        const onboarding = await apiClient.getOnboardingProfile(user.email)
        setOnboardingProfile(onboarding.profile || null)

        if (user.role === 'parent') {
          const parentStudents = await apiClient.getParentStudents(user.email)
          setLinkedStudents(parentStudents.students || [])
        }

        if (user.role === 'teacher') {
          const teacherStudents = await apiClient.getTeacherStudents(user.email)
          setLinkedStudents(teacherStudents.students || [])
        }

        if (user.role === 'admin') {
          const overview = await apiClient.getAdminOverview()
          setLinkedStudents(overview.students || [])
        }
      } catch (error) {
        console.error('Failed to load profile data', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-accent-gold" />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">Profile</h1>
          <p className="text-text-secondary">All details are loaded from user input and linked records</p>
        </motion.div>

        <motion.div className="card-gold mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Account</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p><span className="text-text-secondary">Name:</span> <span className="text-text-primary">{user?.full_name}</span></p>
            <p><span className="text-text-secondary">Email:</span> <span className="text-text-primary">{user?.email}</span></p>
            <p><span className="text-text-secondary">Role:</span> <span className="text-accent-gold uppercase">{user?.role}</span></p>
            <p><span className="text-text-secondary">Learning Level:</span> <span className="text-text-primary capitalize">{onboardingProfile?.learning_level || 'beginner'}</span></p>
          </div>
        </motion.div>

        {user?.role === 'parent' && (
          <motion.div className="card-gold mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Child Information</h2>
            {linkedStudents.length === 0 && <p className="text-text-secondary">No child linked yet.</p>}
            <div className="space-y-3">
              {linkedStudents.map((student) => (
                <div key={student.id} className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                  <p className="text-text-primary font-semibold">{student.name}</p>
                  <p className="text-sm text-text-secondary">Age: {student.age} • Level: {student.level}</p>
                  <p className="text-sm text-text-secondary">Autism: {student.autism_level || onboardingProfile?.autism_level || 'not set'}</p>
                  <p className="text-sm text-text-secondary">Email: {student.email}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {(user?.role === 'teacher' || user?.role === 'admin') && (
          <motion.div className="card-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">
              {user?.role === 'teacher' ? 'Students with Parent Info' : 'All Students'}
            </h2>
            {linkedStudents.length === 0 && <p className="text-text-secondary">No students available.</p>}
            <div className="space-y-3">
              {linkedStudents.map((student) => (
                <div key={student.id} className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                  <p className="text-text-primary font-semibold">{student.name}</p>
                  <p className="text-sm text-text-secondary">Parent: {student.parent_name || 'Not linked'}</p>
                  <p className="text-sm text-text-secondary">Age: {student.age} • Level: {student.level}</p>
                  <p className="text-sm text-text-secondary">Autism: {student.autism_level || 'not set'}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

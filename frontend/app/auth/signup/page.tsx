'use client'

import React, { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { apiClient } from '@/lib/api-client'
import { useAuthStore } from '@/stores'
import { User } from '@/types'

export default function SignupPage() {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const setToken = useAuthStore((state) => state.setToken)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    role: 'teacher',
    child_name: '',
    child_age: '8',
    autism_level: 'level_1',
    learning_level: 'beginner',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showRoleSelector, setShowRoleSelector] = useState(false)

  const enterDemoMode = (role: 'parent' | 'teacher' | 'admin') => {
    const demoUser: User = {
      id: 0,
      email: `${role}@local.dev`,
      full_name: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
      role: role,
      is_active: true,
      created_at: new Date().toISOString(),
    }

    apiClient.setToken('demo-token')
    setToken('demo-token')
    setUser(demoUser)
    router.push('/dashboard')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setIsLoading(true)

    try {
      // Step 1: Signup
      try {
        await apiClient.signup(
          formData.email,
          formData.password,
          formData.full_name,
          formData.role
        )
      } catch (err: any) {
        console.error('Signup failed:', err)
        const errorMsg = err.response?.data?.detail || err.message || 'Signup failed'
        throw new Error(`Signup error: ${errorMsg}`)
      }

      // Step 2: Save onboarding profile
      try {
        await apiClient.saveOnboardingProfile({
          role: formData.role,
          user_name: formData.full_name,
          email: formData.email,
          child_name: formData.child_name || undefined,
          child_age: formData.child_age ? Number(formData.child_age) : undefined,
          autism_level: formData.autism_level || undefined,
          learning_level: formData.learning_level || 'beginner',
        })
      } catch (err: any) {
        console.error('Onboarding profile save failed:', err)
        const errorMsg = err.response?.data?.detail || err.message || 'Failed to save profile'
        throw new Error(`Profile save error: ${errorMsg}`)
      }

      // Step 3: Parent add child (if applicable)
      if (formData.role === 'parent' && formData.child_name && formData.child_age) {
        try {
          await apiClient.parentAddChild({
            parent_email: formData.email,
            parent_name: formData.full_name,
            child_name: formData.child_name,
            child_age: Number(formData.child_age),
            autism_level: formData.autism_level,
          })
        } catch (err: any) {
          console.error('Parent add child failed:', err)
          const errorMsg = err.response?.data?.detail || err.message || 'Failed to add child'
          throw new Error(`Add child error: ${errorMsg}`)
        }
      }

      // Step 4: Auto-login after signup
      try {
        const loginResponse = await apiClient.login(formData.email, formData.password)
        setUser(loginResponse.user)
        router.push('/dashboard')
      } catch (err: any) {
        console.error('Auto-login failed:', err)
        const errorMsg = err.response?.data?.detail || err.message || 'Login failed'
        throw new Error(`Login error: ${errorMsg}`)
      }
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.detail || 'An error occurred during signup'
      console.error('Full signup error:', { err, errorMessage })
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-radial-gold opacity-10 blur-3xl" />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="card-gold">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🧠</div>
            <h1 className="text-3xl font-serif font-bold text-accent-gold mb-2">Create Account</h1>
            <p className="text-text-secondary">Join our learning community</p>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              className="mb-6 p-4 bg-red-600 bg-opacity-20 border border-red-500 rounded-lg text-red-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-text-secondary text-sm mb-2">Full Name</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary focus:outline-none focus:border-accent-gold transition"
              >
                <option value="teacher">Teacher</option>
                <option value="parent">Parent</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            {formData.role === 'parent' && (
              <>
                <div>
                  <label className="block text-text-secondary text-sm mb-2">Child Name</label>
                  <input
                    type="text"
                    name="child_name"
                    value={formData.child_name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                    placeholder="Child full name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">Child Age</label>
                  <input
                    type="number"
                    min={2}
                    max={18}
                    name="child_age"
                    value={formData.child_age}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">Autism Level</label>
                  <select
                    name="autism_level"
                    value={formData.autism_level}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary focus:outline-none focus:border-accent-gold transition"
                  >
                    <option value="level_1">Level 1</option>
                    <option value="level_2">Level 2</option>
                    <option value="level_3">Level 3</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-text-secondary text-sm mb-2">Learning Level</label>
              <select
                name="learning_level"
                value={formData.learning_level}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary focus:outline-none focus:border-accent-gold transition"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                placeholder="••••••••"
                required
              />
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full btn-premium py-3 mt-6 disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setShowRoleSelector(true)}
              className="w-full py-3 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Continue in Demo Mode
            </motion.button>
          </form>

          {/* Role Selector Modal */}
          {showRoleSelector && (
            <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-primary-darker border-2 border-accent-gold rounded-lg p-8 max-w-md w-full"
              >
                <h3 className="text-2xl font-serif font-bold text-accent-gold mb-4">Select Demo Role</h3>
                <p className="text-text-secondary mb-6">Choose a role to explore the demo:</p>
                
                <div className="space-y-3">
                  <motion.button
                    onClick={() => enterDemoMode('parent')}
                    className="w-full py-4 bg-primary border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    👨‍👩‍👧 Parent Demo
                    <p className="text-sm text-text-secondary mt-1">Manage your child's learning</p>
                  </motion.button>

                  <motion.button
                    onClick={() => enterDemoMode('teacher')}
                    className="w-full py-4 bg-primary border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    👨‍🏫 Teacher Demo
                    <p className="text-sm text-text-secondary mt-1">Monitor students & run sessions</p>
                  </motion.button>

                  <motion.button
                    onClick={() => enterDemoMode('admin')}
                    className="w-full py-4 bg-primary border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🔐 Admin Demo
                    <p className="text-sm text-text-secondary mt-1">View all system data</p>
                  </motion.button>
                </div>

                <motion.button
                  onClick={() => setShowRoleSelector(false)}
                  className="w-full mt-4 py-2 text-text-secondary hover:text-text-primary transition"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
              </motion.div>
            </div>
          )}

          {/* Divider */}
          <div className="divider-gold my-6" />

          {/* Login link */}
          <p className="text-center text-text-secondary">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-accent-gold hover:text-accent-gold-light transition font-semibold">
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

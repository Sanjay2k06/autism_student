'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { apiClient } from '@/lib/api-client'
import { useAuthStore } from '@/stores'
import { User } from '@/types'

export default function LoginPage() {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const setToken = useAuthStore((state) => state.setToken)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await apiClient.login(email, password)
      setUser(response.user)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials or try again.')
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
            <h1 className="text-3xl font-serif font-bold text-accent-gold mb-2">Welcome Back</h1>
            <p className="text-text-secondary">Sign in to your account</p>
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
              <label className="block text-text-secondary text-sm mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-gold transition"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {isLoading ? 'Logging in...' : 'Login'}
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

          {/* Sign up link */}
          <p className="text-center text-text-secondary">
            Don't have an account?{' '}
            <Link href="/auth/signup" className="text-accent-gold hover:text-accent-gold-light transition font-semibold">
              Sign up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

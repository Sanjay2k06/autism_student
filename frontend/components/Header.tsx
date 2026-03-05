'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'

export function Header() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const token = useAuthStore((state) => state.token)
  const pathname = usePathname()
  const isDemoMode = token === 'demo-token'

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/courses', label: 'Courses', icon: '📚' },
    { href: '/therapist', label: 'Therapist', icon: '👨‍⚕️' },
    { href: '/progress', label: 'Progress', icon: '📈' },
    { href: '/profile', label: 'Profile', icon: '👤' },
    { href: '/dashboard/reports', label: 'Reports', icon: '📋' }
  ]

  return (
    <motion.header
      className="sticky top-0 z-40 bg-gradient-dark border-b border-accent-gold border-opacity-20 backdrop-blur-md glass"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div 
              className="text-3xl"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              🧠
            </motion.div>
            <div>
              <h1 className="font-serif text-xl font-bold text-accent-gold group-hover:text-accent-gold-light transition">
                Brain-Behavior
              </h1>
              <p className="text-xs text-text-secondary">Smart Learning System</p>
            </div>
          </Link>

          {/* Navigation */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <motion.div
                    className={`px-3 py-2 rounded-lg transition-all flex items-center gap-2 ${
                      pathname === link.href
                        ? 'bg-accent-gold text-primary-dark font-semibold'
                        : 'text-text-secondary hover:text-accent-gold hover:bg-primary-darker'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>{link.icon}</span>
                    <span className="text-sm">{link.label}</span>
                  </motion.div>
                </Link>
              ))}
            </nav>
          )}

          {/* Auth buttons */}
          <div className="flex items-center gap-4">
            {isDemoMode && (
              <motion.div
                className="hidden sm:flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </div>
                <span className="text-white font-semibold text-xs">Demo Mode</span>
              </motion.div>
            )}
            
            {!user ? (
              <>
                <Link href="/auth/login" className="text-text-primary hover:text-accent-gold transition">
                  Login
                </Link>
                <Link href="/auth/signup" className="btn-premium">
                  Sign Up
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <span className="hidden sm:block text-text-secondary text-sm">{user.full_name}</span>
                <motion.button
                  onClick={() => {
                    logout()
                    window.location.href = '/'
                  }}
                  className="text-text-secondary hover:text-red-500 transition text-sm px-3 py-1 rounded hover:bg-red-500 hover:bg-opacity-20"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Logout
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  )
}


'use client'

import { useAuthStore } from '@/stores'
import { motion } from 'framer-motion'

export const DemoModeBadge = () => {
  const token = useAuthStore((state) => state.token)
  const isDemoMode = token === 'demo-token'

  if (!isDemoMode) return null

  return (
    <motion.div
      className="fixed top-20 right-4 z-50 bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 rounded-full shadow-lg"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2">
        <div className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </div>
        <span className="text-white font-semibold text-sm">Demo Mode</span>
      </div>
    </motion.div>
  )
}

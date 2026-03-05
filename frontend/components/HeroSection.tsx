'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-radial-gold opacity-30 blur-3xl" />
      <div className="absolute top-20 -left-20 w-40 h-40 bg-accent-gold rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" />
      <div className="absolute -bottom-20 right-20 w-40 h-40 bg-accent-gold rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" />

      <motion.div
        className="relative z-10 max-w-4xl mx-auto px-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Badge */}
        <motion.div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent-gold border-opacity-30 bg-accent-gold bg-opacity-5 mb-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <span className="w-2 h-2 rounded-full bg-accent-gold animate-pulse" />
          <span className="text-text-secondary text-sm">AI-Powered Learning System</span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          className="text-5xl md:text-7xl font-serif font-bold text-text-primary mb-6 leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Smart Learning for{' '}
          <span className="bg-gradient-gold bg-clip-text text-transparent">Autism Children</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-xl text-text-secondary max-w-2xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Detect emotion, monitor attention, and adapt learning in real-time using advanced AI technology designed specifically for autism education.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Link href="/auth/signup" className="btn-premium px-8 py-4 text-lg">
            Get Started
          </Link>
          <motion.button
            className="px-8 py-4 border-2 border-accent-gold text-accent-gold rounded-lg font-semibold hover:bg-accent-gold hover:text-primary-dark transition"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Learn More
          </motion.button>
        </motion.div>

        {/* Features preview */}
        <motion.div
          className="mt-16 grid grid-cols-3 gap-4 md:gap-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          {[
            { icon: '😊', label: 'Emotion Detection' },
            { icon: '👁️', label: 'Attention Tracking' },
            { icon: '🎯', label: 'Adaptive Learning' },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              className="p-4 rounded-lg bg-accent-gold bg-opacity-5 border border-accent-gold border-opacity-20"
              whileHover={{ backgroundColor: 'rgba(200, 169, 126, 0.1)' }}
            >
              <div className="text-3xl mb-2">{feature.icon}</div>
              <p className="text-sm text-text-secondary">{feature.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}

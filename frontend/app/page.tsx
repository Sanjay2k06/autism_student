'use client'

import React, { useState, useEffect } from 'react'
import { HeroSection, SplashScreen } from '@/components'
import { motion } from 'framer-motion'

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      <HeroSection />

      {/* Features Section */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-text-primary mb-4">
            Advanced Features
          </h2>
          <div className="w-20 h-1 bg-gradient-gold mx-auto mb-4" />
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Cutting-edge AI technology designed specifically for autism education
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '😊',
              title: 'Emotion Detection',
              description: 'Real-time facial emotion recognition using advanced CNN models',
            },
            {
              icon: '👁️',
              title: 'Attention Tracking',
              description: 'Eye-gaze and head-pose estimation to monitor focus levels',
            },
            {
              icon: '🎯',
              title: 'Adaptive Learning',
              description: 'Automatically adjusts content difficulty based on student state',
            },
            {
              icon: '📊',
              title: 'Analytics Dashboard',
              description: 'Comprehensive reports and progress tracking for teachers',
            },
            {
              icon: '🧠',
              title: 'AI Decision Engine',
              description: 'Intelligent recommendations based on emotion and attention patterns',
            },
            {
              icon: '📱',
              title: 'Parent Portal',
              description: 'Real-time monitoring and progress updates for parents',
            },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              className="card-gold"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-serif font-bold text-accent-gold mb-2">{feature.title}</h3>
              <p className="text-text-secondary">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 bg-primary-darker bg-opacity-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-text-primary mb-4">
              Built with Latest Technology
            </h2>
            <div className="w-20 h-1 bg-gradient-gold mx-auto" />
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Frontend', items: ['Next.js 14', 'TypeScript', 'TailwindCSS', 'Framer Motion'] },
              { label: 'Backend', items: ['Python FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Uvicorn'] },
              { label: 'AI/ML', items: ['TensorFlow', 'PyTorch', 'OpenCV', 'MediaPipe'] },
              { label: 'Deployment', items: ['Docker', 'Kubernetes', 'Vercel', 'AWS'] },
            ].map((stack, idx) => (
              <motion.div
                key={idx}
                className="glass p-6 rounded-lg"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <h3 className="font-serif font-bold text-accent-gold mb-4">{stack.label}</h3>
                <ul className="space-y-2 text-text-secondary text-sm">
                  {stack.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <motion.div
          className="max-w-3xl mx-auto text-center card-gold"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent-gold mb-4">
            Ready to Transform Learning?
          </h2>
          <p className="text-text-secondary mb-8">
            Join special education centers and parents using our AI-powered learning system to help autism children succeed.
          </p>
          <motion.a
            href="/auth/signup"
            className="btn-premium inline-block px-8 py-4 text-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started Today
          </motion.a>
        </motion.div>
      </section>
    </>
  )
}

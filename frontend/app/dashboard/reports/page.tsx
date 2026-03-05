'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { ReportsChart } from '@/components'
import { apiClient } from '@/lib/api-client'

export default function ReportsPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [reportType, setReportType] = useState('weekly')
  const [reportData, setReportData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  useEffect(() => {
    fetchReport()
  }, [reportType])

  const fetchReport = async () => {
    setIsLoading(true)
    try {
      const data =
        reportType === 'weekly'
          ? await apiClient.getWeeklyReport(1)
          : await apiClient.getMonthlyReport(1)
      setReportData(data)
    } catch (error) {
      console.error('Failed to fetch report:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const emotionDistribution = reportData?.emotion_statistics?.emotion_percentages || {}
  const chartData = Object.entries(emotionDistribution).map(([emotion, percentage]) => ({
    name: emotion,
    value: percentage as number,
  }))

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-4">Reports & Analytics</h1>
          <p className="text-text-secondary">Detailed progress analysis and insights</p>
        </motion.div>

        {/* Report Type Selector */}
        <motion.div
          className="card-gold mb-8 flex gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {['weekly', 'monthly'].map((type) => (
            <motion.button
              key={type}
              onClick={() => setReportType(type)}
              className={`px-6 py-3 rounded-lg font-semibold transition capitalize ${
                reportType === type
                  ? 'btn-premium'
                  : 'border border-accent-gold border-opacity-30 text-text-primary hover:bg-primary-darker'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {type} Report
            </motion.button>
          ))}
        </motion.div>

        {isLoading ? (
          <div className="text-center text-text-secondary py-12">Loading report...</div>
        ) : reportData ? (
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Quick stats */}
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  label: 'Attention Score',
                  value: reportData.attention_score || 0,
                  unit: '%',
                  icon: '👁️',
                },
                {
                  label: 'Dominant Emotion',
                  value: reportData.emotion_statistics?.dominant_emotion || 'N/A',
                  unit: '',
                  icon: '😊',
                },
                {
                  label: 'Total Sessions',
                  value: reportData.emotion_statistics?.total_samples || 0,
                  unit: '',
                  icon: '📊',
                },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  className="card-gold"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text-secondary text-sm mb-2">{stat.label}</p>
                      <p className="text-3xl font-bold text-accent-gold">
                        {stat.value}
                        {stat.unit}
                      </p>
                    </div>
                    <div className="text-4xl">{stat.icon}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Charts */}
            {chartData.length > 0 && (
              <ReportsChart
                title="Emotion Distribution"
                data={chartData}
                type="pie"
                dataKey="value"
              />
            )}

            {/* Detailed Statistics */}
            <motion.div
              className="card-gold"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-xl font-serif font-bold text-accent-gold mb-6">
                Emotion Breakdown
              </h3>

              <div className="space-y-4">
                {Object.entries(reportData.emotion_statistics?.emotion_counts || {}).map(
                  ([emotion, count]: any, idx) => (
                    <motion.div
                      key={emotion}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="capitalize text-text-primary font-semibold">
                          {emotion}
                        </span>
                        <span className="text-accent-gold font-bold">{count} times</span>
                      </div>
                      <div className="w-full bg-primary-darker rounded-full h-2 overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-gold"
                          initial={{ width: 0 }}
                          animate={{
                            width: `${
                              (count /
                                (reportData.emotion_statistics?.total_samples || 1)) *
                              100
                            }%`,
                          }}
                          transition={{ duration: 1, delay: idx * 0.1 }}
                        />
                      </div>
                    </motion.div>
                  )
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <div className="card-gold text-center py-12 text-text-secondary">
            No report data available. Create a learning session first.
          </div>
        )}
      </div>
    </div>
  )
}

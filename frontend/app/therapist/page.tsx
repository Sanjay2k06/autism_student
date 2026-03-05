'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiClient } from '@/lib/api-client';
import EmotionChart from '@/components/therapist/EmotionChart';
import StudentList from '@/components/therapist/StudentList';
import StudentProgress from '@/components/therapist/StudentProgress';
import DailyReport from '@/components/therapist/DailyReport';

interface Student {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

interface TabType {
  type: 'overview' | 'student' | 'daily' | 'weekly';
  studentId?: number;
}

export default function TherapistDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>({ type: 'overview' });
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${apiBase}/api/therapist/students`);
      const data = await response.json();
      if (data.students) {
        setStudents(data.students);
        if (data.students.length > 0) {
          setSelectedStudent(data.students[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-primary-darkest">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-accent-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary font-medium">Loading therapist dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-darkest py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-serif font-bold text-text-primary mb-2">
            🧠 Therapist Dashboard
          </h1>
          <p className="text-text-secondary text-lg">
            Monitor and track student emotional progress
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 mb-6 flex-wrap"
        >
          <button
            onClick={() => setActiveTab({ type: 'overview' })}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab.type === 'overview'
                ? 'bg-gradient-gold text-primary-dark shadow-lg scale-105'
                : 'bg-primary-dark text-text-secondary hover:bg-primary-darker border-2 border-primary-darker'
            }`}
          >
            📊 Overview
          </button>
          {selectedStudent && (
            <>
              <button
                onClick={() => setActiveTab({ type: 'student', studentId: selectedStudent })}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeTab.type === 'student'
                    ? 'bg-gradient-gold text-primary-dark shadow-lg scale-105'
                    : 'bg-primary-dark text-text-secondary hover:bg-primary-darker border-2 border-primary-darker'
                }`}
              >
                📈 Student Progress
              </button>
              <button
                onClick={() => setActiveTab({ type: 'daily', studentId: selectedStudent })}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeTab.type === 'daily'
                    ? 'bg-gradient-gold text-primary-dark shadow-lg scale-105'
                    : 'bg-primary-dark text-text-secondary hover:bg-primary-darker border-2 border-primary-darker'
                }`}
              >
                📅 Daily Report
              </button>
            </>
          )}
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Student List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <StudentList
              students={students}
              selectedStudent={selectedStudent}
              onSelectStudent={(id) => {
                setSelectedStudent(id);
                setActiveTab({ type: 'student', studentId: id });
              }}
            />
          </motion.div>

          {/* Main Content Area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            {activeTab.type === 'overview' && (
              <div>
                <div className="card-gold mb-6">
                  <h2 className="text-2xl font-serif font-bold text-text-primary mb-4">
                    Welcome to Therapist Dashboard
                  </h2>
                  <p className="text-text-secondary mb-4 leading-relaxed">
                    This dashboard allows you to monitor and track your students' emotional progress over time.
                    Select a student from the list to view:
                  </p>
                  <ul className="space-y-2 text-text-secondary ml-4">
                    <li className="flex items-center gap-2">
                      <span className="text-accent-gold">✓</span> Emotion frequency and breakdown
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-gold">✓</span> Positive emotion trends
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-gold">✓</span> Emotion stability and consistency
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-gold">✓</span> Daily and weekly reports
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-gold">✓</span> Improvement analysis and recommendations
                    </li>
                  </ul>
                </div>

                {students.length > 0 && (
                  <div className="grid gap-6">
                    {students.slice(0, 3).map((student) => (
                      <StudentProgress
                        key={student.id}
                        studentId={student.id}
                        studentName={student.name}
                        days={7}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab.type === 'student' && selectedStudent && (
              <div className="space-y-6">
                <StudentProgress
                  studentId={selectedStudent}
                  studentName={students.find(s => s.id === selectedStudent)?.name || ''}
                  days={days}
                />
                <div className="card-gold">
                  <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                    <h2 className="text-2xl font-serif font-bold text-text-primary">
                      Emotion Trends
                    </h2>
                    <select
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="px-4 py-2 bg-primary-darker border-2 border-primary-dark rounded-lg text-text-primary font-semibold focus:border-accent-gold outline-none transition-all"
                    >
                      <option value={7}>Last 7 days</option>
                      <option value={14}>Last 14 days</option>
                      <option value={30}>Last 30 days</option>
                      <option value={90}>Last 90 days</option>
                    </select>
                  </div>
                  <EmotionChart studentId={selectedStudent} days={days} />
                </div>
              </div>
            )}

            {activeTab.type === 'daily' && selectedStudent && (
              <DailyReport studentId={selectedStudent} />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

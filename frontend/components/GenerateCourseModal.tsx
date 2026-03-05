'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '@/lib/api-client';

interface GenerateCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (course: any) => void;
}

export default function GenerateCourseModal({
  isOpen,
  onClose,
  onSuccess,
}: GenerateCourseModalProps) {
  const [topic, setTopic] = useState('');
  const [age, setAge] = useState('8');
  const [autismLevel, setAutismLevel] = useState('moderate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedCourse, setGeneratedCourse] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await apiClient.generateCourse({
        topic: topic.trim(),
        age: parseInt(age),
        autism_level: autismLevel,
      });

      if (response) {
        setGeneratedCourse(response);
        onSuccess(response);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 
        'Failed to generate course. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          {generatedCourse ? (
            // Display Generated Course
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="card-gold max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Course Header */}
              <div className="bg-gradient-gold sticky top-0 p-6 border-b-2 border-accent-gold/30">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-3xl font-serif font-bold text-primary-dark mb-2">
                      {generatedCourse.title}
                    </h2>
                    <p className="text-primary-dark text-opacity-85">{generatedCourse.description}</p>
                  </div>
                  <motion.button
                    onClick={onClose}
                    className="text-primary-dark text-2xl hover:scale-110 transition"
                    whileHover={{ rotate: 90 }}
                  >
                    ✕
                  </motion.button>
                </div>

                {/* Course Meta Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-primary-dark/20">
                  <div>
                    <p className="text-xs text-primary-dark/70 font-semibold">Duration</p>
                    <p className="text-sm text-primary-dark font-bold">{generatedCourse.duration}</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-dark/70 font-semibold">Modules</p>
                    <p className="text-sm text-primary-dark font-bold">{generatedCourse.modules} Modules</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-dark/70 font-semibold">Level</p>
                    <p className="text-sm text-primary-dark font-bold capitalize">{generatedCourse.level}</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-dark/70 font-semibold">Autism-Friendly</p>
                    <p className="text-sm text-primary-dark font-bold">✅ Yes</p>
                  </div>
                </div>
              </div>

              {/* Course Content */}
              <div className="p-6 space-y-6">
                {/* Learning Objectives */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-4 bg-accent-gold/10 rounded-lg border-l-4 border-accent-gold"
                >
                  <h3 className="text-lg font-serif font-bold text-text-primary mb-3 flex items-center gap-2">
                    🎯 Learning Objectives
                  </h3>
                  <ul className="space-y-2 text-text-secondary">
                    <li className="flex gap-2">
                      <span className="text-accent-gold font-bold">✓</span>
                      Understand foundational concepts and core principles
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent-gold font-bold">✓</span>
                      Apply knowledge in practical, real-world situations
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent-gold font-bold">✓</span>
                      Develop problem-solving and critical thinking skills
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent-gold font-bold">✓</span>
                      Build confidence and independence
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent-gold font-bold">✓</span>
                      Create meaningful connections with content
                    </li>
                  </ul>
                </motion.div>

                {/* Key Features */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {generatedCourse.includes && Object.entries(generatedCourse.includes).map(([key, value]: any) => (
                    value && (
                      <div key={key} className="p-3 bg-primary-dark rounded-lg border border-primary-darker flex items-center gap-2">
                        <span className="text-accent-gold text-lg">✓</span>
                        <span className="text-text-primary text-sm font-semibold capitalize">
                          {key.replace(/_/g, ' ')}
                        </span>
                      </div>
                    )
                  ))}
                </motion.div>

                {/* Full Course Content */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="prose prose-invert max-w-none"
                >
                  <div className="bg-primary-darker p-6 rounded-lg border-2 border-primary-dark">
                    <div className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap font-mono">
                      {generatedCourse.detailed_content || generatedCourse.content}
                    </div>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex gap-3 pt-4 border-t border-primary-dark"
                >
                  <motion.button
                    onClick={() => {
                      const element = document.createElement('a');
                      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(
                        generatedCourse.detailed_content || generatedCourse.content
                      ));
                      element.setAttribute('download', `${generatedCourse.title}.txt`);
                      element.style.display = 'none';
                      document.body.appendChild(element);
                      element.click();
                      document.body.removeChild(element);
                    }}
                    className="flex-1 px-4 py-3 btn-premium rounded-lg transition-all font-semibold flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📥 Download Course
                  </motion.button>
                  <motion.button
                    onClick={() => setGeneratedCourse(null)}
                    className="flex-1 px-4 py-3 border-2 border-primary-dark text-text-secondary rounded-lg hover:bg-primary-dark transition-all font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ← Generate Another
                  </motion.button>
                  <motion.button
                    onClick={onClose}
                    className="flex-1 px-4 py-3 btn-premium rounded-lg transition-all font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ✓ Close
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          ) : (
            // Course Generation Form
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="card-gold max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-gold p-6 rounded-t-2xl">
                <h2 className="text-2xl font-serif font-bold text-primary-dark mb-1">
                  🤖 Generate Custom Course
                </h2>
                <p className="text-primary-dark text-opacity-80 text-sm">
                  Create an autism-friendly course with detailed lessons, notes, and activities
                </p>
              </div>

              {/* Content */}
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Topic */}
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Course Topic <span className="text-accent-gold">*</span>
                    </label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g., Social Skills, Emotion Recognition, Daily Routines"
                      className="w-full px-4 py-3 bg-primary-darker border-2 border-primary-dark focus:border-accent-gold rounded-lg text-text-primary placeholder-text-secondary transition-all outline-none"
                      required
                    />
                    <p className="text-xs text-text-secondary mt-1.5">
                      What would you like to learn about?
                    </p>
                  </div>

                  {/* Age */}
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Student Age <span className="text-accent-gold">*</span>
                    </label>
                    <select
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full px-4 py-3 bg-primary-darker border-2 border-primary-dark focus:border-accent-gold rounded-lg text-text-primary transition-all outline-none"
                    >
                      {Array.from({length: 14}, (_, i) => i + 5).map(a => (
                        <option key={a} value={a}>{a} years old</option>
                      ))}
                    </select>
                  </div>

                  {/* Autism Level */}
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Autism Level Support
                    </label>
                    <select
                      value={autismLevel}
                      onChange={(e) => setAutismLevel(e.target.value)}
                      className="w-full px-4 py-3 bg-primary-darker border-2 border-primary-dark focus:border-accent-gold rounded-lg text-text-primary transition-all outline-none"
                    >
                      <option value="mild">Mild (Support Level 1)</option>
                      <option value="moderate">Moderate (Support Level 2)</option>
                      <option value="severe">Severe (Support Level 3)</option>
                    </select>
                    <p className="text-xs text-text-secondary mt-1.5">
                      This customizes course difficulty and support level
                    </p>
                  </div>

                  {/* Error Message */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-4 bg-red-500/10 border-2 border-red-500/30 rounded-lg"
                      >
                        <p className="text-sm text-red-400 flex items-center gap-2">
                          <span>⚠️</span>
                          {error}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <motion.button
                      type="button"
                      onClick={onClose}
                      disabled={loading}
                      className="flex-1 px-4 py-3 border-2 border-primary-dark text-text-secondary rounded-lg hover:bg-primary-dark transition-all disabled:opacity-50 font-semibold"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={loading || !topic.trim()}
                      className="flex-1 px-4 py-3 btn-premium rounded-lg transition-all disabled:opacity-50 font-semibold shadow-lg"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin">⏳</span>
                          Generating...
                        </span>
                      ) : (
                        '✨ Generate Course'
                      )}
                    </motion.button>
                  </div>
                </form>

                {/* Info */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mt-6 p-4 bg-accent-gold/10 rounded-lg border-2 border-accent-gold/30"
                >
                  <p className="text-xs text-text-primary leading-relaxed">
                    <strong className="text-accent-gold">✨ What You'll Get:</strong> Complete course with detailed modules, learning objectives, visual supports, interactive activities, teacher notes, sensory considerations, quizzes, and progress tracking!
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

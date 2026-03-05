'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface StudentProgressProps {
  studentId: number;
  studentName: string;
  days: number;
}

interface Stats {
  emotion_frequency: Record<string, string>;
  emotion_counts: Record<string, number>;
  positive_emotions: string;
  positive_count: number;
  emotion_stability: string;
  stability_score: number;
  trend: {
    trend: string;
    first_period_avg: string;
    second_period_avg: string;
  };
}

interface ImprovementData {
  improvement_score: string;
  trend: string;
  first_period_positive: string;
  second_period_positive: string;
  recommendation: string;
}

export default function StudentProgress({
  studentId,
  studentName,
  days,
}: StudentProgressProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [improvement, setImprovement] = useState<ImprovementData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [studentId, days]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, improvementRes] = await Promise.all([
        axios.get(`/api/therapist/student/${studentId}/emotion-stats?days=${days}`),
        axios.get(`/api/therapist/student/${studentId}/improvement-analysis?days=${days}`),
      ]);

      if (statsRes.data.status === 'ok') {
        setStats(statsRes.data);
      }
      if (improvementRes.data.status === 'ok') {
        setImprovement(improvementRes.data);
      }
    } catch (error) {
      console.error('Error fetching student progress:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      happy: 'bg-yellow-100 text-yellow-800',
      sad: 'bg-blue-100 text-blue-800',
      angry: 'bg-red-100 text-red-800',
      surprised: 'bg-purple-100 text-purple-800',
      neutral: 'bg-gray-100 text-gray-800',
      fear: 'bg-orange-100 text-orange-800',
      disgust: 'bg-green-100 text-green-800',
    };
    return colors[emotion] || 'bg-gray-100 text-gray-800';
  };

  const getTrendIcon = (trend: string): string => {
    if (trend === 'up') return '📈';
    if (trend === 'down') return '📉';
    return '→';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {studentName}
        </h2>
        <p className="text-gray-600">
          Emotional Analytics - Last {days} days
        </p>
      </div>

      {/* Improvement Score */}
      {improvement && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl shadow-lg p-6 border-l-4 border-green-600">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Overall Improvement
              </h3>
              <div className="text-4xl font-bold text-green-600">
                {improvement.improvement_score}
              </div>
              <p className="text-gray-600 mt-2">{improvement.trend}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Positive Emotions Trend
              </h3>
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-sm text-gray-600">First Period</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {improvement.first_period_positive}
                  </div>
                </div>
                <div className="text-3xl">→</div>
                <div>
                  <div className="text-sm text-gray-600">Recent Period</div>
                  <div className="text-2xl font-bold text-green-600">
                    {improvement.second_period_positive}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <p className="text-sm text-gray-700">
              <strong>Recommendation:</strong> {improvement.recommendation}
            </p>
          </div>
        </div>
      )}

      {/* Emotion Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Sessions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-sm text-gray-600 font-medium">Total Sessions</div>
            <div className="text-4xl font-bold text-purple-600 mt-2">
              {stats.emotion_counts ? Object.values(stats.emotion_counts).reduce((a, b) => a + b, 0) : 0}
            </div>
          </div>

          {/* Positive Emotions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-sm text-gray-600 font-medium">Positive Emotions</div>
            <div className="text-4xl font-bold text-yellow-600 mt-2">
              {stats.positive_emotions}
            </div>
            <div className="text-sm text-gray-500 mt-2">
              {stats.positive_count} sessions
            </div>
          </div>

          {/* Emotion Stability */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-sm text-gray-600 font-medium">Emotion Stability</div>
            <div className="text-4xl font-bold text-blue-600 mt-2">
              {stats.emotion_stability}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              {stats.stability_score > 70 ? '✓ Very Consistent' : stats.stability_score > 50 ? '→ Moderately Consistent' : '✗ Variable'}
            </div>
          </div>
        </div>
      )}

      {/* Emotion Breakdown */}
      {stats && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            Emotion Breakdown
          </h3>
          <div className="space-y-4">
            {Object.entries(stats.emotion_frequency).map(([emotion, percentage]) => (
              <div key={emotion}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 font-medium capitalize">
                    {emotion}
                  </span>
                  <span className="text-gray-900 font-bold">
                    {percentage}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${getEmotionColorBar(emotion)}`}
                    style={{
                      width: percentage.replace('%', ''),
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getEmotionColorBar(emotion: string): string {
  const colors: Record<string, string> = {
    happy: 'bg-yellow-500',
    sad: 'bg-blue-500',
    angry: 'bg-red-500',
    surprised: 'bg-purple-500',
    neutral: 'bg-gray-500',
    fear: 'bg-orange-500',
    disgust: 'bg-green-500',
  };
  return colors[emotion] || 'bg-gray-500';
}

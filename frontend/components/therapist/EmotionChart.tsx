'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface EmotionChartProps {
  studentId: number;
  days: number;
}

interface Stats {
  emotion_counts: Record<string, number>;
  emotion_frequency: Record<string, string>;
}

export default function EmotionChart({ studentId, days }: EmotionChartProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [studentId, days]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `/api/therapist/student/${studentId}/emotion-stats?days=${days}`
      );
      if (response.data.status === 'ok') {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching emotion stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded-lg"></div>;
  }

  if (!stats) {
    return <div className="text-gray-500 text-center py-8">No data available</div>;
  }

  const maxCount = Math.max(...Object.values(stats.emotion_counts), 1);

  const emotionEmojis: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    surprised: '😮',
    neutral: '😐',
    fear: '😨',
    disgust: '🤢',
  };

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Emotion Distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(stats.emotion_counts)
            .sort(([, a], [, b]) => b - a)
            .map(([emotion, count]) => (
              <div key={emotion}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-700 capitalize flex items-center gap-2">
                    <span className="text-2xl">
                      {emotionEmojis[emotion] || '😶'}
                    </span>
                    {emotion}
                  </span>
                  <span className="text-gray-900 font-bold">
                    {count} detections
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${getBarColor(emotion)}`}
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(stats.emotion_frequency)
          .sort(([, a], [, b]) => {
            const aVal = parseFloat(a);
            const bVal = parseFloat(b);
            return bVal - aVal;
          })
          .map(([emotion, percentage]) => (
            <div
              key={emotion}
              className="bg-gray-50 rounded-lg p-4 text-center border border-gray-200"
            >
              <div className="text-2xl mb-2">
                {emotionEmojis[emotion] || '😶'}
              </div>
              <div className="text-xs text-gray-600 uppercase font-semibold">
                {emotion}
              </div>
              <div className="text-lg font-bold text-gray-900 mt-1">
                {percentage}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function getBarColor(emotion: string): string {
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

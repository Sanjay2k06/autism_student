'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface DailyReportProps {
  studentId: number;
}

interface TimelineEntry {
  time: string;
  emotion: string;
  confidence: number;
}

interface DailyData {
  date: string;
  total_detections: number;
  hourly_breakdown: Record<string, Record<string, number>>;
  timeline: TimelineEntry[];
}

export default function DailyReport({ studentId }: DailyReportProps) {
  const [dailyData, setDailyData] = useState<DailyData | null>(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDailyReport();
  }, [studentId, selectedDate]);

  const fetchDailyReport = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `/api/therapist/student/${studentId}/daily-report?date=${selectedDate}`
      );
      if (response.data.status === 'ok') {
        setDailyData(response.data);
      }
    } catch (error) {
      console.error('Error fetching daily report:', error);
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

  const emotionEmojis: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    surprised: '😮',
    neutral: '😐',
    fear: '😨',
    disgust: '🤢',
  };

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      happy: 'bg-yellow-50 border-yellow-200',
      sad: 'bg-blue-50 border-blue-200',
      angry: 'bg-red-50 border-red-200',
      surprised: 'bg-purple-50 border-purple-200',
      neutral: 'bg-gray-50 border-gray-200',
      fear: 'bg-orange-50 border-orange-200',
      disgust: 'bg-green-50 border-green-200',
    };
    return colors[emotion] || 'bg-gray-50 border-gray-200';
  };

  return (
    <div className="space-y-6">
      {/* Date Selector */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {dailyData && (
        <>
          {/* Daily Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Daily Report - {new Date(dailyData.date).toLocaleDateString()}
            </h2>
            <p className="text-gray-600">
              Total Emotion Detections: <strong>{dailyData.total_detections}</strong>
            </p>
          </div>

          {/* Hourly Breakdown */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Hourly Breakdown
            </h3>
            <div className="space-y-4">
              {Object.entries(dailyData.hourly_breakdown)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([hour, emotions]) => (
                  <div key={hour} className="border border-gray-200 rounded-lg p-4">
                    <div className="font-semibold text-gray-900 mb-3">
                      {`${hour.padStart(2, '0')}:00 - ${hour.padStart(2, '0')}:59`}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(emotions).map(([emotion, count]) => (
                        <div
                          key={emotion}
                          className={`px-3 py-2 rounded-lg border ${getEmotionColor(emotion)}`}
                        >
                          <span className="text-lg mr-1">
                            {emotionEmojis[emotion] || '😶'}
                          </span>
                          <span className="capitalize font-medium">
                            {emotion}: {count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Emotion Timeline
            </h3>
            <div className="space-y-3">
              {dailyData.timeline.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No emotion detections for this date
                </p>
              ) : (
                dailyData.timeline.map((entry, idx) => {
                  const time = new Date(entry.time);
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-4 p-3 rounded-lg border ${getEmotionColor(
                        entry.emotion
                      )}`}
                    >
                      <span className="text-3xl">
                        {emotionEmojis[entry.emotion] || '😶'}
                      </span>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 capitalize">
                          {entry.emotion}
                        </div>
                        <div className="text-sm text-gray-600">
                          {time.toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-900">
                          {(entry.confidence * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-gray-600">
                          Confidence
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface ChartData {
  timestamp?: string
  name?: string
  value: number
  emotion?: string
  [key: string]: any
}

interface ReportsChartProps {
  title: string
  data: ChartData[]
  type?: 'line' | 'bar' | 'pie'
  dataKey?: string
  colors?: string[]
}

export function ReportsChart({
  title,
  data,
  type = 'line',
  dataKey = 'value',
  colors = ['#C8A97E', '#D4B483', '#E8D7B7'],
}: ReportsChartProps) {
  return (
    <motion.div
      className="card-gold"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-xl font-serif font-bold text-accent-gold mb-4">{title}</h3>

      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'line' && (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 169, 126, 0.2)" />
              <XAxis dataKey="timestamp" stroke="#BFA88C" />
              <YAxis stroke="#BFA88C" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(11, 31, 28, 0.9)',
                  border: '1px solid #C8A97E',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke="#C8A97E"
                dot={{ fill: '#D4B483' }}
              />
            </LineChart>
          )}

          {type === 'bar' && (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 169, 126, 0.2)" />
              <XAxis dataKey="name" stroke="#BFA88C" />
              <YAxis stroke="#BFA88C" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(11, 31, 28, 0.9)',
                  border: '1px solid #C8A97E',
                }}
              />
              <Legend />
              <Bar dataKey={dataKey} fill="#C8A97E" />
            </BarChart>
          )}

          {type === 'pie' && (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label
                outerRadius={80}
                fill="#8884d8"
                dataKey={dataKey}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(11, 31, 28, 0.9)',
                  border: '1px solid #C8A97E',
                }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

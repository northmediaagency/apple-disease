import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { TopPrediction } from '../types/api';

interface ConfidenceChartProps {
  predictions: TopPrediction[];
}

export const ConfidenceChart: React.FC<ConfidenceChartProps> = ({ predictions }) => {
  const data = predictions.map((p) => ({
    name: p.class_name,
    confidence: Math.round(p.confidence * 1000) / 10,
  }));

  // Fresh agricultural green gradient levels
  const COLORS = ['#059669', '#10b981', '#34d399', '#6ee7b7'];

  return (
    <div className="w-full h-56 bg-slate-50/70 rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 15, bottom: 5 }}
        >
          <XAxis
            type="number"
            domain={[0, 100]}
            unit="%"
            tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12, fill: '#1e293b', fontWeight: 600 }}
            width={125}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`, 'Confidence']}
            contentStyle={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
              color: '#0f172a',
              fontSize: '12px',
              fontWeight: 600,
              padding: '8px 12px',
            }}
            cursor={{ fill: 'rgba(16, 185, 129, 0.05)' }}
          />
          <Bar
            dataKey="confidence"
            radius={[0, 8, 8, 0]}
            barSize={20}
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing="ease-out"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

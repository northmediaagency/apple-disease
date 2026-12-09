import React from 'react';
import { motion } from 'framer-motion';
import { HistoryItem } from '../types/api';
import { 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  PieChart as PieIcon,
  Layers,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface DashboardProps {
  history: HistoryItem[];
}

export const Dashboard: React.FC<DashboardProps> = ({ history }) => {
  const total = history.length;
  const healthyCount = history.filter((h) =>
    h.prediction.predicted_class.toLowerCase().includes('healthy')
  ).length;
  const invalidCount = history.filter((h) => !h.prediction.is_valid_plant).length;
  const diseasedCount = total - healthyCount - invalidCount;

  // Compute distribution of predicted classes
  const classCounts: Record<string, number> = {};
  history.forEach((h) => {
    const cls = h.prediction.predicted_class;
    classCounts[cls] = (classCounts[cls] || 0) + 1;
  });

  const pieData = Object.keys(classCounts).map((key) => ({
    name: key,
    value: classCounts[key],
  }));

  const PIE_COLORS = ['#059669', '#e11d48', '#ea580c', '#0284c7', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <div className="inline-flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60 mb-2">
          <Activity className="w-4 h-4 text-emerald-600" /> Live Session Telemetry
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
          Diagnostic Analytics & History
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Historical overview of all image diagnostic requests handled in this browser session.
        </p>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Analyses', val: total, icon: Layers, color: 'text-slate-900', bg: 'bg-slate-100' },
          { label: 'Healthy Apples', val: healthyCount, icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Diseased Apples', val: diseasedCount, icon: AlertTriangle, color: 'text-amber-700', bg: 'bg-amber-50' },
          { label: 'Rejected Non-Apples', val: invalidCount, icon: ShieldAlert, color: 'text-rose-700', bg: 'bg-rose-50' },
        ].map((kpi, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4, scale: 1.02 }}
            transition={{ delay: idx * 0.08, type: 'spring', stiffness: 300, damping: 20 }}
            className="glass-card rounded-2xl p-6 border border-slate-200/80 flex items-center gap-4 transition-shadow hover:shadow-lg hover:shadow-emerald-500/5 cursor-default"
          >
            <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center ${kpi.color}`}>
              <kpi.icon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                {kpi.label}
              </span>
              <div className="text-3xl font-black text-slate-900 mt-0.5">{kpi.val}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80 flex flex-col justify-between"
        >
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-600" />
              Pathological Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-1">Classification proportions across all queries</p>
          </div>

          {total === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
              <Sparkles className="w-8 h-8 mb-2 opacity-50 text-emerald-600" />
              Upload an image to start collecting live telemetry.
            </div>
          ) : (
            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={50}
                    paddingAngle={4}
                    label={(entry) => `${entry.name} (${entry.value})`}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      color: '#0f172a',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Recent Session Logs */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Recent Query Activity
              </h3>
              <p className="text-xs text-slate-500 mt-1">Live buffer of current session uploads</p>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
              No recent inspections recorded.
            </div>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/70 hover:border-emerald-300 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt="Specimen thumbnail"
                      className="w-12 h-12 object-cover rounded-xl border border-slate-200 bg-slate-100"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        {item.prediction.predicted_class}
                      </h4>
                      <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${
                      !item.prediction.is_valid_plant
                        ? 'text-rose-700 bg-rose-50 border-rose-200'
                        : item.prediction.predicted_class.toLowerCase().includes('healthy')
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                        : 'text-amber-700 bg-amber-50 border-amber-200'
                    }`}>
                      {item.prediction.is_valid_plant
                        ? `${Math.round(item.prediction.confidence * 100)}%`
                        : 'Rejected'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

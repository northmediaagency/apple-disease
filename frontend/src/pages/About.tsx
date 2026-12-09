import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Cpu, 
  Layers, 
  Terminal,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';
import { apiService } from '../services/api';
import { ModelInfoResponse } from '../types/api';

export const About: React.FC = () => {
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);

  useEffect(() => {
    apiService.getModelInfo()
      .then(setModelInfo)
      .catch((err) => console.error('Failed to get model info', err));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Technical Specification
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 mt-1">
          Vision Transformer Architecture
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
          Deep learning architecture, multi-head self-attention mechanics, and intelligent image domain validation.
        </p>
      </motion.div>

      {/* Model Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80"
      >
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-6">
          <Cpu className="w-5 h-5 text-emerald-600" />
          Active Inference Runtime Specifications
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Model Status</span>
            <div className="text-base font-extrabold text-slate-900 mt-1 flex items-center gap-2">
              {modelInfo?.model_loaded ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Loaded (Active)
                </>
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Standby
                </>
              )}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Target Hardware</span>
            <div className="text-base font-extrabold text-slate-900 mt-1 uppercase">
              {modelInfo?.device || 'CPU / MPS'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Patch Grid / Resolution</span>
            <div className="text-base font-extrabold text-slate-900 mt-1">
              {modelInfo?.image_size ? `${modelInfo.image_size} × ${modelInfo.image_size} px` : '224 × 224 px'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Output Cardinality</span>
            <div className="text-base font-extrabold text-slate-900 mt-1">
              {modelInfo?.num_classes || 4} Disease Classes
            </div>
          </div>
        </div>
      </motion.div>

      {/* Vision Transformer Deep Dive */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-6"
      >
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-600" />
          Why Vision Transformers (ViT) Over Traditional CNNs?
        </h3>

        <div className="text-slate-600 text-sm leading-relaxed space-y-4">
          <p>
            Unlike traditional Convolutional Neural Networks that rely solely on local receptive fields, 
            the <strong>Vision Transformer (ViT-Base)</strong> decomposes the input into non-overlapping 
            16×16 spatial patches and processes them with stacked multi-head self-attention.
          </p>

          {/* Interactive Patch Token Simulation Canvas */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white my-6 overflow-hidden relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live 16×16 Patch Projection Grid
              </span>
              <span className="text-[11px] text-slate-400">Hover patches to inspect self-attention links</span>
            </div>

            <div className="grid grid-cols-8 gap-2 max-w-md mx-auto p-2">
              {Array.from({ length: 32 }).map((_, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.25, backgroundColor: 'rgba(16, 185, 129, 0.6)', borderColor: '#34d399' }}
                  animate={{
                    borderColor: ['rgba(52, 211, 153, 0.2)', 'rgba(52, 211, 153, 0.5)', 'rgba(52, 211, 153, 0.2)'],
                  }}
                  transition={{ repeat: Infinity, duration: 3, delay: (i % 8) * 0.1 }}
                  className="aspect-square rounded-lg border border-emerald-500/30 bg-emerald-950/40 flex items-center justify-center text-[10px] font-mono text-emerald-300/80 cursor-pointer shadow-xs transition-colors"
                >
                  P{i + 1}
                </motion.div>
              ))}
            </div>
            <p className="text-center text-[11px] text-slate-400 mt-3 font-mono">
              768-dimensional linear projection vectors per patch
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <h4 className="font-bold text-emerald-700 text-sm mb-1.5 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Global Spatial Context
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Captures spatial dependencies across distant lesions on the leaf or apple fruit surface simultaneously,
                avoiding false alarms from isolated specular reflections.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <h4 className="font-bold text-emerald-700 text-sm mb-1.5 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Robust Subject Filtering
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Smart color distribution and attention pooling isolate apple regions even when held in a human hand,
                while reliably rejecting unrelated animal, human face, and object photos.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* CLI & Architecture Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-6"
      >
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Terminal className="w-5 h-5 text-emerald-600" /> Operational Commands
        </div>

        <div className="space-y-4 text-xs font-mono">
          <div>
            <p className="text-slate-500 mb-1.5 font-sans">// Start FastAPI Inference Server:</p>
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-emerald-400 overflow-x-auto shadow-inner">
              uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
            </div>
          </div>

          <div>
            <p className="text-slate-500 mb-1.5 font-sans">// Start React UI Dev Server:</p>
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-emerald-400 overflow-x-auto shadow-inner">
              npm run dev
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

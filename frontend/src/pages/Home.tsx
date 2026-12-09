import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ScanLine, ArrowRight, Sparkles,
  Upload, Zap, Shield, Eye, Layers, Brain, CheckCircle2
} from 'lucide-react';

export const Home: React.FC = () => {
  const diseases = [
    {
      name: 'Apple Scab',
      pathogen: 'Venturia inaequalis',
      severity: 'High Impact',
      emoji: '🍂',
      desc: 'Velvety olive-brown lesions causing severe leaf drop and corky fruit blemishes.',
      bg: 'bg-amber-50/70 border-amber-200/80 text-amber-900',
      badge: 'bg-amber-100 text-amber-800',
    },
    {
      name: 'Black Rot',
      pathogen: 'Botryosphaeria obtusa',
      severity: 'Critical Hazard',
      emoji: '🌑',
      desc: 'Concentric dark rot lesions causing frog-eye leaf spot and calyx end rot.',
      bg: 'bg-rose-50/70 border-rose-200/80 text-rose-900',
      badge: 'bg-rose-100 text-rose-800',
    },
    {
      name: 'Cedar Apple Rust',
      pathogen: 'Gymnosporangium juniperi-virginianae',
      severity: 'Moderate',
      emoji: '🍁',
      desc: 'Bright yellow-orange aecia lesions transferred from juniper host trees.',
      bg: 'bg-orange-50/70 border-orange-200/80 text-orange-900',
      badge: 'bg-orange-100 text-orange-800',
    },
    {
      name: 'Healthy Apple',
      pathogen: 'Physiologically Normal Leaf',
      severity: 'Optimal Vigor',
      emoji: '🍏',
      desc: 'Uniform chlorophyll distribution with no necrosis or pathogen damage.',
      bg: 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900',
      badge: 'bg-emerald-100 text-emerald-800',
    },
  ];

  const features = [
    {
      icon: Eye,
      title: 'Smart Specimen Validation',
      desc: 'Rejects photos of animals, humans without apples, vehicles, and arbitrary objects automatically with helpful guidance.',
    },
    {
      icon: Shield,
      title: 'Foliage & Whole Fruit Analysis',
      desc: 'Accurately diagnoses both foliar apple leaves and whole harvested apple fruits across red, yellow, and green varieties.',
    },
    {
      icon: Brain,
      title: 'Vision Transformer (ViT)',
      desc: 'Self-attention layers process 16×16 non-overlapping image patches to capture long-range pathological relationships.',
    },
    {
      icon: Zap,
      title: 'Instant Agronomic Guidance',
      desc: 'Delivers real-time softmax confidence, causal pathogen taxonomy, and actionable orchard management interventions.',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* ────────────────── Hero Section ────────────────── */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 light-mesh">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-xs border border-emerald-200/80 text-emerald-800 text-xs font-bold mb-8"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Vision Transformer AI for Agricultural Pathology</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-5xl mx-auto"
          >
            Intelligent Apple Disease Detection Powered by{' '}
            <span className="text-gradient">Vision AI</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal"
          >
            Upload any specimen photo — apple foliage or whole harvested fruit.
            Our deep learning model screens the specimen automatically and delivers instant clinical pathology insights.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Link to="/analyze">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 20px 35px -10px rgba(5, 150, 105, 0.4)' }}
                whileTap={{ scale: 0.96 }}
                className="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-emerald-600/25 flex items-center gap-2.5 transition-all"
              >
                <ScanLine className="w-5 h-5 text-emerald-200" />
                <span>Upload & Inspect Specimen</span>
              </motion.button>
            </Link>

            <Link to="/about">
              <motion.button
                whileHover={{ scale: 1.05, borderColor: '#10b981' }}
                whileTap={{ scale: 0.96 }}
                className="px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base border border-slate-200 shadow-sm flex items-center gap-2 transition-all"
              >
                <span>ViT Architecture</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </motion.button>
            </Link>
          </motion.div>

          {/* Live Scanner Interactive Preview Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 max-w-xl mx-auto rounded-3xl p-5 bg-white/90 backdrop-blur-xl border border-emerald-200/70 shadow-2xl shadow-emerald-500/10 relative overflow-hidden text-left"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-bold text-slate-900">Neural Attention Stream</span>
              </div>
              <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200/50">
                16×16 Patches Active
              </span>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-slate-900 h-44 flex items-center justify-center border border-slate-800">
              {/* Animated visual tokens grid */}
              <div className="absolute inset-0 grid grid-cols-8 grid-rows-4 gap-1 p-2 opacity-25 pointer-events-none">
                {Array.from({ length: 32 }).map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.2, 0.8, 0.2] }}
                    transition={{ repeat: Infinity, duration: 2.5, delay: (i % 8) * 0.15 }}
                    className="border border-emerald-400/40 rounded-xs bg-emerald-500/10"
                  />
                ))}
              </div>

              {/* Center apple graphic */}
              <motion.div
                animate={{ y: [-3, 3, -3] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                className="text-6xl select-none"
              >
                🍎
              </motion.div>

              {/* Sweeping laser line */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] animate-scan-light" />
              </div>

              {/* Floating diagnostic badge */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md rounded-xl px-3 py-1.5 shadow-lg border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Healthy Specimen: 96% Match</span>
              </motion.div>
            </div>
          </motion.div>

          {/* Key Metrics Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-3xl bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-sm"
          >
            {[
              { val: '4', label: 'Pathological Classes' },
              { val: '16×16', label: 'Patch Attention' },
              { val: '<1.5s', label: 'Inference Latency' },
              { val: 'Auto', label: 'Specimen Filter' },
            ].map((stat, i) => (
              <div key={i} className="text-center p-3">
                <div className="text-2xl sm:text-3xl font-black text-slate-900">{stat.val}</div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ────────────────── Intelligent Capabilities ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
            Intelligent Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
            Engineered for Real-World Farm Imagery
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xl mx-auto">
            Advanced vision algorithms designed to handle diverse field conditions, backgrounds, and user framing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6 }}
              className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 border border-emerald-100 shadow-2xs">
                  <feat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ────────────────── ViT Pipeline ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 rounded-3xl sm:rounded-[40px] p-8 sm:p-14 text-white shadow-2xl relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-900/60 px-3 py-1 rounded-full border border-emerald-700/60">
              Diagnostic Pipeline
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
              How the Vision Transformer Operates
            </h3>
            <p className="text-emerald-200/70 text-sm mt-2">
              Step-by-step breakdown from raw photo upload to normalized diagnostic certainty.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', icon: Upload, title: 'Specimen Ingestion', desc: 'Accepts high-res leaf, fruit, or hand-held photo. Validates apple domain presence.' },
              { step: '02', icon: Eye, title: 'Patch Tokenization', desc: 'Splits image into non-overlapping 16×16 spatial pixel patches with positional embeddings.' },
              { step: '03', icon: Brain, title: 'Multi-Head Attention', desc: 'Transformer encoder correlates lesions and chlorosis patterns across the entire foliar surface.' },
              { step: '04', icon: Layers, title: 'Agronomic Output', desc: 'Produces softmax probabilities, causal pathogen classification, and field treatment advisory.' },
            ].map((p, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 relative">
                <div className="w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-300 font-extrabold flex items-center justify-center text-sm mb-4">
                  {p.step}
                </div>
                <h4 className="font-bold text-white text-base mb-2">{p.title}</h4>
                <p className="text-emerald-100/70 text-xs leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────── Supported Classes ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
            Target Taxonomies
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
            Supported Pathological Categories
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            Calibrated on benchmark PlantVillage botanical datasets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {diseases.map((d) => (
            <motion.div
              key={d.name}
              whileHover={{ y: -6 }}
              className={`rounded-3xl p-6 sm:p-7 border shadow-xs transition-all ${d.bg}`}
            >
              <div className="text-3xl mb-4">{d.emoji}</div>
              <h3 className="text-xl font-bold text-slate-900">{d.name}</h3>
              <p className="text-xs text-slate-600 italic mt-1 font-serif">{d.pathogen}</p>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed">{d.desc}</p>
              <div className="mt-5 pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <span className={`px-2.5 py-1 rounded-full font-bold ${d.badge}`}>
                  {d.severity}
                </span>
                <span className="text-slate-500 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Supported
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ────────────────── CTA ────────────────── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="glass-card rounded-3xl sm:rounded-[36px] p-8 sm:p-14 glow-green-subtle">
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Ready to Analyze Your Apple Sample?
          </h3>
          <p className="text-slate-600 text-sm sm:text-base mt-3 max-w-lg mx-auto">
            Get instant Vision Transformer diagnostic inference with full disease profile and spray advisory.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/analyze">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-10 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-xl shadow-emerald-600/25 flex items-center gap-2.5 transition-all"
              >
                <ScanLine className="w-5 h-5 text-emerald-200" />
                <span>Launch Analysis Studio</span>
              </motion.button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

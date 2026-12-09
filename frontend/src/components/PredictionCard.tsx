import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle, AlertTriangle, CheckCircle, RefreshCw, ShieldAlert,
  Leaf, XCircle, Sparkles, Copy, Check
} from 'lucide-react';
import { PredictionResponse } from '../types/api';
import { ConfidenceChart } from './ConfidenceChart';
import { DiseaseInformation } from './DiseaseInformation';

interface PredictionCardProps {
  prediction: PredictionResponse;
  imageUrl: string;
  onReset: () => void;
}

export const PredictionCard: React.FC<PredictionCardProps> = ({
  prediction,
  imageUrl,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);
  const [animatedConf, setAnimatedConf] = useState(0);

  const isHealthy = prediction.predicted_class.toLowerCase().includes('healthy');
  const isNotApple = !prediction.is_valid_plant;
  const targetConf = Math.round(prediction.confidence * 1000) / 10;

  // Smooth number counter animation for confidence percentage
  useEffect(() => {
    if (isNotApple) return;
    let start = 0;
    const duration = 1200; // ms
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = targetConf / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= targetConf) {
        setAnimatedConf(targetConf);
        clearInterval(timer);
      } else {
        setAnimatedConf(Math.round(start * 10) / 10);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [targetConf, isNotApple]);

  const handleCopySummary = () => {
    const text = `Diagnosis: ${prediction.predicted_class} (${targetConf}% match)\nEvaluated with AppleVision.\nConsult extension services before chemical intervention.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 25, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* ────────────────── Non-Apple Image Rejection ────────────────── */}
      {isNotApple && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="glass-card rounded-3xl p-8 sm:p-12 glow-card-red border-red-200"
        >
          <div className="text-center space-y-6 max-w-2xl mx-auto">
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
              className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shadow-md shadow-red-500/10"
            >
              <ShieldAlert className="w-8 h-8 sm:w-10 sm:h-10" />
            </motion.div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-100/80 px-3 py-1 rounded-full">
                Invalid Image
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
                No Apple Detected
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
                {prediction.message ||
                  'This photo does not appear to contain an apple leaf or fruit. Photos of animals, humans without apples, vehicles, and household items are automatically filtered.'}
              </p>
            </div>

            {/* Thumbnail Preview with red accent */}
            <div className="relative max-w-xs mx-auto rounded-2xl overflow-hidden border border-red-200 shadow-sm bg-slate-900">
              <img src={imageUrl} alt="Invalid sample" className="w-full h-52 object-contain" />
              <div className="absolute inset-0 bg-gradient-to-t from-red-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 inset-x-3 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
                <XCircle className="w-4 h-4 text-red-400" />
                <span>Diagnosis not available for this image</span>
              </div>
            </div>

            {/* What works best advice */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-left">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Supported Specimen Types:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-2xs">
                  <Leaf className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Apple Foliage / Leaf surface</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-2xs">
                  <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Whole Apple Fruit (harvested or on tree)</span>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onReset}
              className="px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 mx-auto shadow-lg shadow-slate-900/10 transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Upload an Apple Photo
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* ────────────────── Valid Apple Prediction ────────────────── */}
      {!isNotApple && (
        <div className="glass-card rounded-3xl p-6 sm:p-10 glow-card-green">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Left: Input Image Preview & Actions */}
            <div className="w-full lg:w-1/3 flex flex-col items-center">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-950 shadow-inner relative group">
                <img
                  src={imageUrl}
                  alt="Inspected apple specimen"
                  className="w-full h-72 object-contain mx-auto"
                />

                {/* Animated Laser scan line */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  <div className="w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] animate-scan-light" />
                </div>
              </div>

              {/* Utility Action Buttons */}
              <div className="w-full grid grid-cols-2 gap-2 mt-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCopySummary}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Report</span>
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onReset}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Scan Next</span>
                </motion.button>
              </div>
            </div>

            {/* Right: Diagnosis Details */}
            <div className="w-full lg:w-2/3">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200/60 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    Primary Diagnosis
                  </span>
                  <motion.h2
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl sm:text-4xl font-black text-slate-900 mt-2 flex items-center gap-2.5"
                  >
                    {prediction.predicted_class}
                    {isHealthy ? (
                      <CheckCircle className="w-8 h-8 text-emerald-600 inline-block" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-amber-500 inline-block" />
                    )}
                  </motion.h2>
                </div>

                {/* Animated Confidence Counter Box */}
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: 'spring' }}
                  className="text-right bg-slate-50 border border-slate-200/60 px-5 py-3 rounded-2xl shadow-2xs"
                >
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">
                    Confidence Score
                  </span>
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 font-mono">
                    {animatedConf}%
                  </span>
                </motion.div>
              </div>

              {/* Uncertainty advisory if confidence is marginal */}
              {prediction.low_confidence_warning && (
                <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Marginal Confidence (&lt;60%)</p>
                    <p className="mt-0.5 text-amber-800 leading-relaxed text-xs">
                      {prediction.message ||
                        'The model has lower confidence on this frame. Ensure natural daylight and close-up focus on the leaf spots.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Animated Confidence Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Diagnostic Match</span>
                  <span className="text-emerald-700 font-mono font-bold">{animatedConf}%</span>
                </div>
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${targetConf}%` }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-full rounded-full transition-all relative ${
                      isHealthy
                        ? 'bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600'
                        : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600'
                    }`}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </motion.div>
                </div>
              </div>

              {/* Probabilities Breakdown with Horizontal Bars */}
              <div className="mt-8">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
                  <span>Class Distribution Probabilities</span>
                  <span className="text-[11px] font-normal text-slate-400">Vision Transformer</span>
                </h4>
                <ConfidenceChart predictions={prediction.top_predictions} />
              </div>
            </div>
          </div>

          {/* Disease Field Profile & Management Guide */}
          <DiseaseInformation className={prediction.predicted_class} />
        </div>
      )}
    </motion.div>
  );
};

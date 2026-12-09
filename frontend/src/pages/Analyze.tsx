import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageUploader } from '../components/ImageUploader';
import { PredictionCard } from '../components/PredictionCard';
import { apiService } from '../services/api';
import { PredictionResponse, HistoryItem } from '../types/api';
import { AlertCircle, Sparkles, Zap, Info, Eye, Layers, Brain, CheckCircle2 } from 'lucide-react';

interface AnalyzeProps {
  onAddHistory: (item: HistoryItem) => void;
}

export const Analyze: React.FC<AnalyzeProps> = ({ onAddHistory }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scanStages = [
    { title: 'Scanning image morphology...', icon: Eye },
    { title: 'Extracting 16×16 visual patch tokens...', icon: Layers },
    { title: 'Running Vision Transformer self-attention...', icon: Brain },
    { title: 'Generating diagnostic pathology report...', icon: Sparkles },
  ];

  // Animated step ticker during loading
  useEffect(() => {
    if (!isLoading) {
      setScanStep(0);
      return;
    }
    const interval = setInterval(() => {
      setScanStep((prev) => (prev < scanStages.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(interval);
  }, [isLoading, scanStages.length]);

  const handleImageSelected = (file: File) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPrediction(null);
    setErrorMessage(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPrediction(null);
    setErrorMessage(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await apiService.predictImage(selectedFile);
      // Brief pause to allow the user to see the stage completion
      setTimeout(() => {
        setPrediction(result);
        setIsLoading(false);

        if (previewUrl) {
          onAddHistory({
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            imageUrl: previewUrl,
            prediction: result,
          });
        }
      }, 600);
    } catch (err: any) {
      console.error('Prediction failed:', err);
      setIsLoading(false);
      if (err.response?.status === 503) {
        setErrorMessage(
          'Model service is currently initializing. Please try again in a moment.'
        );
      } else if (err.response?.data?.detail) {
        const detail = err.response.data.detail;
        setErrorMessage(typeof detail === 'string' ? detail : detail.message || 'Validation error');
      } else {
        setErrorMessage(
          'Could not connect to backend server. Make sure the FastAPI service on port 8000 is running.'
        );
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Title Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Foliage & Fruit Diagnostic Studio</span>
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Leaf & Fruit Disease Inspection
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-3 max-w-xl mx-auto leading-relaxed">
          Upload an apple leaf or fruit photograph. Our vision model screens for scab, rot, and rust patterns, with actionable spray recommendations.
        </p>
      </motion.div>

      {/* Error Alert */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 shadow-sm text-sm"
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Inspection Notice: </span>
              <span>{errorMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Zone / Results */}
      <AnimatePresence mode="wait">
        {!prediction ? (
          <motion.div
            key="upload-container"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="glass-card rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden"
          >
            <ImageUploader
              onImageSelected={handleImageSelected}
              selectedFile={selectedFile}
              onClear={handleClear}
              disabled={isLoading}
            />

            {/* Multistage Live Scanning Progress Animation */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-emerald-50/80 via-white to-green-50/60 border border-emerald-200/90 shadow-sm relative overflow-hidden"
              >
                {/* Background scanning wave effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-100/30 to-transparent -translate-x-full animate-shimmer" />

                <div className="flex items-center justify-between mb-4 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-600" />
                    </span>
                    <span className="font-bold text-sm text-slate-900 tracking-tight">
                      Vision Transformer Neural Diagnostics in Progress
                    </span>
                  </div>
                  <motion.span
                    key={scanStep}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200/60 px-3 py-1 rounded-full shadow-2xs"
                  >
                    Stage {scanStep + 1} of {scanStages.length}
                  </motion.span>
                </div>

                {/* Stages Ticker */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mt-3 relative z-10">
                  {scanStages.map((stage, idx) => {
                    const isPassed = idx < scanStep;
                    const isCurrent = idx === scanStep;
                    const Icon = stage.icon;

                    return (
                      <motion.div
                        key={idx}
                        animate={isCurrent ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                        transition={isCurrent ? { repeat: Infinity, duration: 1.8 } : {}}
                        className={`p-3 rounded-xl border transition-all text-xs flex items-center gap-2 ${
                          isCurrent
                            ? 'bg-white border-emerald-400 text-emerald-950 font-bold shadow-md shadow-emerald-500/10'
                            : isPassed
                            ? 'bg-emerald-100/60 border-emerald-300 text-emerald-800 font-semibold'
                            : 'bg-white/40 border-slate-200/60 text-slate-400'
                        }`}
                      >
                        {isPassed ? (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring' }}
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          </motion.div>
                        ) : (
                          <Icon className={`w-4 h-4 flex-shrink-0 ${isCurrent ? 'text-emerald-600 animate-spin' : 'text-slate-400'}`} />
                        )}
                        <span className="truncate">{stage.title}</span>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Animated Progress bar */}
                <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden mt-4 relative z-10 p-0.5 border border-slate-200/40">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 rounded-full relative"
                    animate={{ width: `${((scanStep + 1) / scanStages.length) * 100}%` }}
                    transition={{ duration: 0.45, ease: 'easeInOut' }}
                  >
                    <div className="absolute inset-0 bg-white/30 animate-pulse" />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Bottom Actions */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Info className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Automatic filtering validates apple fruit and leaf pathology</span>
              </div>

              <motion.button
                whileHover={selectedFile && !isLoading ? { scale: 1.03 } : {}}
                whileTap={selectedFile && !isLoading ? { scale: 0.97 } : {}}
                onClick={handleAnalyze}
                disabled={!selectedFile || isLoading}
                className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md ${
                  !selectedFile || isLoading
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25 hover:shadow-lg'
                }`}
              >
                {isLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    <span>Analyzing Specimen...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-emerald-200" />
                    <span>Run Diagnosis</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <PredictionCard
            key="result-container"
            prediction={prediction}
            imageUrl={previewUrl || ''}
            onReset={handleClear}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

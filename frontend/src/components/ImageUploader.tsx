import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Image as ImageIcon, X, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  selectedFile,
  onClear,
  disabled = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = useCallback((file: File) => {
    setError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/avif', 'image/heic'];
    if (!validTypes.includes(file.type) && !file.name.toLowerCase().match(/\.(jpg|jpeg|png|webp|bmp|avif|heic)$/)) {
      setError('Please provide a valid image format (JPEG, PNG, WEBP, AVIF, or BMP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10 MB limit.');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onImageSelected(file);
  }, [onImageSelected]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files?.[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear();
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-4 bg-red-50 border border-red-200/80 rounded-2xl flex items-center gap-3 text-sm text-red-800 shadow-sm"
          >
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!selectedFile || !previewUrl ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !disabled && fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-3xl p-10 sm:p-14 text-center cursor-pointer transition-all duration-300 overflow-hidden group ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50/60 scale-[0.99] shadow-xl shadow-emerald-500/10'
                : 'border-slate-300/80 hover:border-emerald-500 bg-white/70 hover:bg-emerald-50/20 shadow-sm hover:shadow-lg hover:shadow-emerald-500/5'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/bmp,image/avif,image/heic,.avif"
              className="hidden"
              onChange={handleChange}
              disabled={disabled}
            />

            <div className="flex flex-col items-center justify-center space-y-4">
              <motion.div
                animate={isDragging ? { scale: 1.12, y: -6 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-50 to-green-100/70 border border-emerald-200/60 flex items-center justify-center text-emerald-700 shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all"
              >
                <UploadCloud className="w-10 h-10" />
              </motion.div>

              <div>
                <p className="font-extrabold text-slate-900 text-lg sm:text-xl">
                  Upload an apple photo or foliage sample
                </p>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Drag and drop your image here, or{' '}
                  <span className="text-emerald-700 font-semibold underline decoration-emerald-400 decoration-2 underline-offset-4">
                    click to browse
                  </span>
                </p>
              </div>

              {/* Supported Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200/60 px-3 py-1 rounded-full shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Apple Foliage & Leaves
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200/60 px-3 py-1 rounded-full shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Whole Apple Fruits
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200/60 px-3 py-1 rounded-full shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Red, Green & Gold Apples
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400 pt-2 font-mono">
                <span>JPEG • PNG • WEBP • HEIC</span>
                <span>•</span>
                <span>Max 10 MB</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="relative rounded-3xl overflow-hidden border border-slate-200/90 bg-slate-950 group shadow-xl"
          >
            <img
              src={previewUrl}
              alt="Uploaded specimen preview"
              className="w-full h-80 sm:h-96 object-contain mx-auto"
            />

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleClear}
                disabled={disabled}
                className="bg-white/95 hover:bg-white text-slate-900 px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xl transition-all"
              >
                <X className="w-4 h-4 text-red-500" /> Select Different Image
              </motion.button>
            </div>

            {/* Quick delete button */}
            <button
              onClick={handleClear}
              disabled={disabled}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors backdrop-blur-sm"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Metadata chip */}
            <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md text-white/90 px-3.5 py-1.5 rounded-xl text-xs font-mono border border-white/10 flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>{selectedFile.name}</span>
              <span className="text-white/40">•</span>
              <span>{(selectedFile.size / 1024).toFixed(0)} KB</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

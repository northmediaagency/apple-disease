import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ShieldCheck, Bug, ThermometerSun, CheckCircle2, Leaf, Droplets } from 'lucide-react';
import { apiService } from '../services/api';
import { DiseaseInfo } from '../types/api';

interface DiseaseInformationProps {
  className: string;
}

export const DiseaseInformation: React.FC<DiseaseInformationProps> = ({ className }) => {
  const [info, setInfo] = useState<DiseaseInfo | null>(null);

  useEffect(() => {
    apiService.getDiseaseInfo(className)
      .then(setInfo)
      .catch(() => {
        apiService.getClasses()
          .then((res) => {
            const found = res.classes.find(
              (c) => c.name.toLowerCase() === className.toLowerCase()
            );
            if (found) {
              setInfo({
                name: found.name,
                description: found.description || '',
                symptoms: [],
                prevention: [],
                severity: found.severity || 'Unknown',
                pathogen: found.pathogen || 'Unknown',
                favorable_conditions: 'Unknown',
              });
            }
          })
          .catch(() => {});
      });
  }, [className]);

  const isHealthy = className.toLowerCase().includes('healthy');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-slate-50/60 rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs mt-8"
    >
      <div className="flex items-center gap-2.5 mb-4">
        {isHealthy ? (
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        )}
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          {isHealthy ? 'Specimen Health & Crop Vigor' : 'Pathological Profile & Field Guidance'}
        </h3>
      </div>

      <p className="text-slate-600 text-sm leading-relaxed mb-6">
        {info?.description ||
          (isHealthy
            ? 'The apple leaf specimen displays uniform chlorophyll distribution, healthy cellular density, and no pathogen symptoms.'
            : 'Accessing comprehensive agronomic knowledge base...')}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pathogen Details */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs"
        >
          <div className="flex items-center gap-2 font-bold text-slate-800 text-sm mb-3">
            <Bug className="w-4 h-4 text-emerald-600" /> Causal Pathogen & Severity
          </div>
          <div className="space-y-2 text-xs text-slate-600">
            <p>
              <span className="font-bold text-slate-800">Causal Agent:</span>{' '}
              <span className="italic">{info?.pathogen || (isHealthy ? 'N/A (Normal foliage)' : 'Fungal organism')}</span>
            </p>
            <p>
              <span className="font-bold text-slate-800">Severity Tier:</span>{' '}
              <span className={`px-2 py-0.5 rounded-md font-bold ${
                info?.severity === 'High' ? 'bg-red-100 text-red-700' :
                info?.severity === 'Moderate' ? 'bg-amber-100 text-amber-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>
                {info?.severity || (isHealthy ? 'None' : 'Moderate')}
              </span>
            </p>
            {info?.favorable_conditions && info.favorable_conditions !== 'N/A' && (
              <p>
                <span className="font-bold text-slate-800">Favorable Climate:</span>{' '}
                {info.favorable_conditions}
              </p>
            )}
          </div>
        </motion.div>

        {/* Symptoms */}
        {info?.symptoms && info.symptoms.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs"
          >
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm mb-3">
              <Leaf className="w-4 h-4 text-emerald-600" /> Diagnostic Symptoms
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {info.symptoms.slice(0, 4).map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Prevention & Treatment */}
        {info?.prevention && info.prevention.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className={`bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs ${info.symptoms.length > 0 ? 'md:col-span-2' : ''}`}
          >
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm mb-3">
              <ThermometerSun className="w-4 h-4 text-emerald-600" /> Orchard Prevention & Interventions
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              {info.prevention.map((prev, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{prev}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Fallback for healthy leaf */}
        {isHealthy && (!info?.symptoms || info.symptoms.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs"
          >
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm mb-3">
              <Droplets className="w-4 h-4 text-emerald-600" /> Agronomic Maintenance
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Maintain regular canopy scouting to catch primary lesions early.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Ensure balanced nitrogen and potassium fertilization for optimal foliar resistance.</span>
              </li>
            </ul>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

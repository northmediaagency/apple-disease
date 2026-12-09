import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200/80 bg-white text-slate-600 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        {/* Top Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12 pb-14 border-b border-slate-100">
          {/* Brand & Summary */}
          <div className="col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center space-x-2.5 group">
              <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform">
                🍎
              </span>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                Apple<span className="text-emerald-700">Vision</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm">
              Instant foliar pathology diagnostics for orchard managers, extension agents, and commercial growers. Identify infections before yield loss occurs.
            </p>

            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/80">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              <span>Inference Engine • Operational</span>
            </div>
          </div>

          {/* Column 1: Diagnostics */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Diagnostics
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-medium">
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Leaf Scanner
                </Link>
              </li>
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Fruit Inspection
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Session Telemetry
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Model Specs
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Diseases */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Disease Library
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-medium">
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors flex items-center justify-between group">
                  <span>Apple Scab</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors flex items-center justify-between group">
                  <span>Black Rot</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors flex items-center justify-between group">
                  <span>Cedar Apple Rust</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link to="/analyze" className="text-slate-600 hover:text-emerald-700 transition-colors flex items-center justify-between group">
                  <span>Healthy Foliage</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-medium">
              <li>
                <a
                  href="http://localhost:8000/api/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-600 hover:text-emerald-700 transition-colors flex items-center gap-1"
                >
                  <span>REST API Docs</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <Link to="/about" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Architecture Overview
                </Link>
              </li>
              <li>
                <span className="text-slate-400 cursor-default">Field Scouting Guide</span>
              </li>
              <li>
                <span className="text-slate-400 cursor-default">Privacy & Security</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-medium">
            <span>© {new Date().getFullYear()} AppleVision. Designed for orchard health.</span>
            <span>•</span>
            <span className="text-slate-400">All predictions are probabilistic agronomic advisories.</span>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
            title="Scroll to top of page"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

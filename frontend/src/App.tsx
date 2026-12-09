import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ParticleBackground } from './components/ParticleBackground';
import { Home } from './pages/Home';
import { Analyze } from './pages/Analyze';
import { Dashboard } from './pages/Dashboard';
import { About } from './pages/About';
import { HistoryItem } from './types/api';

export const App: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleAddHistory = (item: HistoryItem) => {
    setHistory((prev) => [item, ...prev]);
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#f8faf9] text-slate-900 relative selection:bg-emerald-500/20 selection:text-emerald-950">
        <ParticleBackground />
        <Navbar />
        <main className="flex-1 relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/analyze" element={<Analyze onAddHistory={handleAddHistory} />} />
            <Route path="/dashboard" element={<Dashboard history={history} />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;

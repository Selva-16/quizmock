import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] p-4 text-white">
      <div className="max-w-4xl w-full text-center animate-fade-in">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          Train & Evaluation
        </h1>
        <p className="text-gray-400 text-lg md:text-xl mb-16 max-w-2xl mx-auto leading-relaxed">
          Select your evaluation path to begin. Whether you're troubleshooting systems or mastering language, we've got you covered.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Windows Quiz Card */}
          <div 
            onClick={() => navigate('/windows')}
            className="glass-card group p-10 cursor-pointer border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-500 transform hover:-translate-y-2 text-left"
          >
            <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4 group-hover:text-blue-400 transition-colors">Windows 10 Specialist</h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              Demonstrate your expertise in Windows 10 troubleshooting, configuration, and system management.
            </p>
            <div className="flex items-center text-blue-400 font-bold tracking-wide">
              START QUIZ 
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>

          {/* English Quiz Card */}
          <div 
            onClick={() => navigate('/english')}
            className="glass-card group p-10 cursor-pointer border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-500 transform hover:-translate-y-2 text-left"
          >
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4 group-hover:text-emerald-400 transition-colors">English Language Test</h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              Evaluate your speaking, listening, and dictation skills with our comprehensive, AI-powered evaluation.
            </p>
            <div className="flex items-center text-emerald-400 font-bold tracking-wide">
              START TEST 
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        </div>

        <div className="mt-20 text-white/20 text-xs tracking-widest uppercase">
          Enterprise Evaluation Platform &copy; 2026
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

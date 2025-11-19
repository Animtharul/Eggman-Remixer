import React from 'react';
import RemixStation from './components/RemixStation';

function App() {
  return (
    <div className="min-h-screen w-full bg-dark-950 text-white selection:bg-brand-500/30">
      {/* Ambient Background Effects */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-brand-900/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[10%] right-[5%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 py-8">
        <nav className="w-full max-w-7xl mx-auto px-6 mb-8 flex justify-between items-center">
           <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
             <div className="w-8 h-8 bg-gradient-to-tr from-brand-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-brand-500/20">
               <span className="text-white">AI</span>
             </div>
             <span>EggMan<span className="text-brand-500">Remixer</span></span>
           </div>
           <a 
             href="https://ai.google.dev" 
             target="_blank" 
             rel="noreferrer" 
             className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2"
           >
             Powered by Gemini
             <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" className="w-4 h-4" alt="Gemini Logo" />
           </a>
        </nav>

        <main>
          <RemixStation />
        </main>

        <footer className="max-w-7xl mx-auto px-6 py-12 mt-12 border-t border-gray-800/50 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} EggMan Remixer. Built with React & Google Gemini.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
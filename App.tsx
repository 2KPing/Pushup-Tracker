
import React, { useState, useEffect } from 'react';
import Tracker from './components/Tracker';
import Statistics from './components/Statistics';
import { getMotivation } from './services/geminiService';
import { getHistory } from './services/storageService';
import { getTodayStr } from './utils/dateUtils';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'track' | 'stats'>('track');
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [motivation, setMotivation] = useState<string>('...');
  const [updateKey, setUpdateKey] = useState(0);

  const fetchMotivation = async () => {
    const history = getHistory();
    const total = history.reduce((acc, curr) => acc + curr.count, 0);
    const quote = await getMotivation(total);
    setMotivation(quote);
  };

  useEffect(() => {
    fetchMotivation();
    const interval = setInterval(fetchMotivation, 300000);
    return () => clearInterval(interval);
  }, []);

  const handleDataChange = () => {
    setUpdateKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-black overflow-hidden selection:bg-white selection:text-black relative">
      
      {/* Header - Centered Layout */}
      <header className="pt-8 pb-3 px-8 bg-black">
        <div className="flex justify-center items-center mb-3">
          <h1 className="text-lg font-bold tracking-[0.2em] text-white uppercase text-center">
            PushUp Pal
          </h1>
        </div>

        {/* Minimal Motivation Ticker - Centered */}
        {activeTab === 'track' && (
          <div className="overflow-hidden animate-in fade-in slide-in-from-top-1 duration-500">
             <p className="text-[9px] text-zinc-400 uppercase tracking-[0.15em] font-medium leading-relaxed text-center">
              {motivation}
             </p>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto pb-20">
        {activeTab === 'track' ? (
          <Tracker 
            selectedDate={selectedDate} 
            setSelectedDate={setSelectedDate} 
            onDataChange={handleDataChange} 
          />
        ) : (
          <Statistics key={`stats-${updateKey}`} />
        )}
      </main>

      {/* Bottom Navigation Tabs */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black/90 backdrop-blur-md border-t border-zinc-900 z-50">
        <div className="flex items-center justify-around h-16 px-8">
          <button 
            onClick={() => setActiveTab('track')}
            className={`flex flex-col items-center gap-1 transition-all group ${activeTab === 'track' ? 'text-white' : 'text-zinc-600'}`}
          >
            <span className={`text-[9px] font-bold uppercase tracking-[0.25em] ${activeTab === 'track' ? 'opacity-100' : 'opacity-60'}`}>
              Track
            </span>
            <div className={`h-[2px] w-4 bg-white transition-all duration-300 ${activeTab === 'track' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
          </button>

          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center gap-1 transition-all group ${activeTab === 'stats' ? 'text-white' : 'text-zinc-600'}`}
          >
            <span className={`text-[9px] font-bold uppercase tracking-[0.25em] ${activeTab === 'stats' ? 'opacity-100' : 'opacity-60'}`}>
              Stats
            </span>
            <div className={`h-[2px] w-4 bg-white transition-all duration-300 ${activeTab === 'stats' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;


import React, { useState, useEffect, useMemo } from 'react';
import { updateDailyCount, getCountForDate } from '../services/storageService';
import { getTodayStr, formatDate } from '../utils/dateUtils';

interface TrackerProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onDataChange: () => void;
}

const Tracker: React.FC<TrackerProps> = ({ selectedDate, setSelectedDate, onDataChange }) => {
  const [count, setCount] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLogged, setIsLogged] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  // Calendar view state
  const [viewDate, setViewDate] = useState(new Date());

  useEffect(() => {
    setCount(getCountForDate(selectedDate));
    setIsLogged(false);
  }, [selectedDate]);

  const handleUpdate = (delta: number) => {
    updateDailyCount(selectedDate, delta);
    setCount(getCountForDate(selectedDate));
    setIsUpdating(true);
    setIsLogged(false);
    setTimeout(() => setIsUpdating(false), 80);
    onDataChange();
  };

  const handleLog = () => {
    setIsLogged(true);
    setTimeout(() => setIsLogged(false), 2000);
  };

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setIsPickerOpen(false);
  };

  const isToday = selectedDate === getTodayStr();

  const changeDateByDelta = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + delta);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    // Prevent navigating to the future
    if (dateStr > getTodayStr() && delta > 0) return;

    setSelectedDate(dateStr);
  };

  const secondaryIncrements = [
    { label: '+5', value: 5 },
    { label: '+10', value: 10 },
    { label: '+15', value: 15 },
    { label: '+25', value: 25 },
    { label: '+50', value: 50 },
  ];

  // Calendar Helpers
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = getTodayStr();
    
    const days = [];
    // Padding for start of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Days of month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        day: d,
        dateStr,
        isFuture: dateStr > today
      });
    }
    return days;
  }, [viewDate]);

  const openPicker = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    setViewDate(new Date(y, m - 1, d));
    setIsPickerOpen(true);
  };

  const changeMonth = (delta: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
    setViewDate(newDate);
  };

  const monthYearLabel = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col items-center justify-between flex-1 w-full px-8 pb-4">
      
      {/* Date Selection Trigger with Side Nav Controls */}
      <div className="w-full flex justify-between items-center pt-1">
        <button 
          onClick={() => changeDateByDelta(-1)}
          className="p-2 text-zinc-700 hover:text-white active:scale-90 transition-all"
          aria-label="Previous day"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>

        <button 
          onClick={openPicker}
          className="flex flex-col items-center group active:scale-95 transition-transform"
        >
          <span className="text-[7px] font-black uppercase tracking-[0.4em] text-zinc-600 mb-0.5">
            Session Date
          </span>
          <div className="flex items-center space-x-2 border-b border-zinc-800 pb-0.5 group-hover:border-zinc-400 transition-colors">
            <span className="text-xs font-bold text-white tracking-widest uppercase">
              {isToday ? 'Today' : formatDate(selectedDate)}
            </span>
            <svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </div>
        </button>

        <button 
          onClick={() => changeDateByDelta(1)}
          disabled={isToday}
          className={`p-2 transition-all ${isToday ? 'opacity-0 pointer-events-none' : 'text-zinc-700 hover:text-white active:scale-90'}`}
          aria-label="Next day"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      {/* Counter Display - Compressed Padding */}
      <div className="flex flex-col items-center justify-center flex-1 py-4 relative">
        <div className={`text-[100px] font-bold leading-none tabular-nums transition-all duration-75 relative z-10 ${isUpdating ? 'scale-105 opacity-40' : 'opacity-100'}`}>
          {count}
        </div>
      </div>

      {/* Inputs Section - Compressed Height */}
      <div className="w-full space-y-4">
        {/* Primary Row: +1 and -1 */}
        <div className="flex space-x-3">
          <button 
            onClick={() => handleUpdate(1)}
            className="flex-[3] h-16 bg-white text-black rounded-xl flex items-center justify-center active:scale-95 transition-all shadow-xl shadow-white/5 font-bold"
          >
            <span className="text-2xl tracking-tighter">+1</span>
          </button>
          <button 
            onClick={() => count > 0 && handleUpdate(-1)}
            className="flex-1 h-16 bg-black text-zinc-400 border border-zinc-800 rounded-xl flex items-center justify-center active:scale-95 transition-all"
            disabled={count === 0}
          >
            <span className="text-lg font-medium">-1</span>
          </button>
        </div>

        {/* Secondary Increments Grid */}
        <div className="grid grid-cols-5 gap-1.5">
          {secondaryIncrements.map((btn) => (
            <button
              key={btn.label}
              onClick={() => handleUpdate(btn.value)}
              className="h-11 bg-zinc-950 border border-zinc-900 text-zinc-400 rounded-lg flex items-center justify-center active:scale-90 transition-all hover:bg-zinc-900 hover:text-white"
            >
              <span className="text-xs font-bold">{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Log/Save Button */}
        <div className="pt-2">
          <button 
            onClick={handleLog}
            className={`w-full h-12 rounded-lg font-bold uppercase tracking-[0.2em] text-[9px] transition-all duration-500 flex items-center justify-center gap-2 border ${
              isLogged 
              ? 'bg-white text-black border-white' 
              : 'bg-black text-zinc-500 border-zinc-900 hover:border-zinc-700'
            }`}
          >
            {isLogged ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                Session Logged
              </>
            ) : (
              'Log Session'
            )}
          </button>
        </div>
      </div>

      {/* Calendar Modal Remains Same (Z-Index handles overlay) */}
      {isPickerOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-black border border-zinc-900 p-6 rounded-[2rem] shadow-[0_0_80px_rgba(255,255,255,0.03)] flex flex-col items-center animate-in zoom-in-95 duration-300">
            <header className="w-full flex justify-between items-center mb-6 px-2">
              <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">
                {monthYearLabel}
              </h3>
              <button onClick={() => changeMonth(1)} className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </header>
            <div className="w-full grid grid-cols-7 gap-y-2 mb-6">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="text-[8px] font-black text-zinc-700 text-center uppercase tracking-widest">{d}</div>
              ))}
              {calendarDays.map((day, i) => {
                if (!day) return <div key={i} />;
                const isSelected = day.dateStr === selectedDate;
                const isTodayDate = day.dateStr === getTodayStr();
                return (
                  <button
                    key={i}
                    disabled={day.isFuture}
                    onClick={() => selectDate(day.dateStr)}
                    className={`aspect-square flex items-center justify-center rounded-full text-[11px] font-bold transition-all relative ${day.isFuture ? 'text-zinc-900 cursor-not-allowed' : 'text-zinc-400 hover:text-white'} ${isSelected ? 'bg-white !text-black shadow-lg shadow-white/10' : ''}`}
                  >
                    {day.day}
                    {isTodayDate && !isSelected && <div className="absolute bottom-1 w-1 h-1 bg-white rounded-full"></div>}
                  </button>
                );
              })}
            </div>
            <button onClick={() => setIsPickerOpen(false)} className="w-full py-4 text-[9px] font-black uppercase tracking-[0.4em] text-zinc-600 hover:text-white transition-colors border-t border-zinc-900 mt-2">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracker;


import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getHistory } from '../services/storageService';
import { TimeRange, DailyStat } from '../types';
import { getRangeDates, getCalendarMonthDates, formatDate, getTodayStr } from '../utils/dateUtils';

const Statistics: React.FC = () => {
  const [range, setRange] = useState<TimeRange>('7D');
  const [viewDate, setViewDate] = useState(new Date());
  
  const history = getHistory();
  const today = getTodayStr();

  const statsData = useMemo(() => {
    let dateRange: string[] = [];
    if (range === '7D') {
      dateRange = getRangeDates(7);
    } else {
      dateRange = getCalendarMonthDates(viewDate.getFullYear(), viewDate.getMonth());
    }

    return dateRange.map(date => {
      const entry = history.find(h => h.date === date);
      return {
        date,
        displayDate: date.split('-')[2], // Just the day number
        count: entry ? entry.count : 0
      } as DailyStat;
    });
  }, [range, viewDate, history]);

  const total = useMemo(() => history.reduce((acc, curr) => acc + curr.count, 0), [history]);
  const record = useMemo(() => Math.max(0, ...history.map(h => h.count)), [history]);
  
  const average = useMemo(() => {
    if (history.length === 0) return 0;
    const daysWithData = new Set(history.map(h => h.date)).size;
    return Math.round(total / (daysWithData || 1));
  }, [history, total]);

  // Dynamic Y-axis: increase to nearest 25th value above max
  const yAxisMax = useMemo(() => {
    const maxVal = Math.max(...statsData.map(d => d.count), 0);
    const base = Math.max(maxVal, 25);
    return Math.ceil((base + 1) / 25) * 25;
  }, [statsData]);

  // Standard clean ticks in increments of 25
  const ticks = useMemo(() => {
    return Array.from({length: Math.round(yAxisMax/25) + 1}, (_, i) => i * 25);
  }, [yAxisMax]);

  const handlePrevPage = () => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    setViewDate(newDate);
  };

  const handleNextPage = () => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    const now = new Date();
    // Cannot go past current month
    if (newDate.getFullYear() < now.getFullYear() || (newDate.getFullYear() === now.getFullYear() && newDate.getMonth() <= now.getMonth())) {
      setViewDate(newDate);
    }
  };

  const canGoPrev = true; // No longer limited to current year
  const canGoNext = viewDate.getMonth() < new Date().getMonth() || viewDate.getFullYear() < new Date().getFullYear();

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black p-3 rounded-xl border border-zinc-800 shadow-2xl">
          <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest mb-1">{formatDate(payload[0].payload.date)}</p>
          <p className="text-sm font-black text-white uppercase">{payload[0].value} Pushups</p>
        </div>
      );
    }
    return null;
  };

  const monthLabel = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col w-full flex-1 px-8 space-y-10 pb-12">
      
      {/* Stats Summary Cards at the top */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col bg-zinc-950 p-6 rounded-3xl border border-zinc-900">
          <span className="text-[8px] text-zinc-500 uppercase tracking-[0.25em] font-black mb-1">Record</span>
          <span className="text-3xl font-bold text-white tabular-nums italic">{record}</span>
        </div>
        <div className="flex flex-col bg-zinc-950 p-6 rounded-3xl border border-zinc-900">
          <span className="text-[8px] text-zinc-500 uppercase tracking-[0.25em] font-black mb-1">Total</span>
          <span className="text-3xl font-bold text-white tabular-nums italic">{total}</span>
        </div>
        <div className="col-span-2 flex justify-between items-center bg-zinc-950/50 px-6 py-4 rounded-2xl border border-zinc-900/50">
           <span className="text-[8px] text-zinc-600 uppercase tracking-[0.25em] font-black">Daily Average</span>
           <span className="text-lg font-bold text-zinc-400 tabular-nums">{average}</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Weekly / Monthly Tabs centered */}
        <div className="flex justify-center border-b border-zinc-900 pb-2 space-x-12">
          <button
            onClick={() => setRange('7D')}
            className={`text-[10px] font-bold tracking-widest uppercase transition-all flex-shrink-0 ${range === '7D' ? 'text-white' : 'text-zinc-700'}`}
          >
            Weekly
          </button>
          <button
            onClick={() => setRange('1M')}
            className={`text-[10px] font-bold tracking-widest uppercase transition-all flex-shrink-0 ${range === '1M' ? 'text-white' : 'text-zinc-700'}`}
          >
            Monthly
          </button>
        </div>

        {/* Monthly Navigator - Pair with Monthly selection */}
        {range === '1M' && (
          <div className="flex items-center justify-between px-2 bg-zinc-950/30 rounded-full py-2 border border-zinc-900/50">
            <button 
              onClick={handlePrevPage}
              disabled={!canGoPrev}
              className={`p-2 transition-opacity ${!canGoPrev ? 'opacity-10' : 'opacity-100'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
              {monthLabel}
            </span>
            <button 
              onClick={handleNextPage}
              disabled={!canGoNext}
              className={`p-2 transition-opacity ${!canGoNext ? 'opacity-10' : 'opacity-100'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        )}

        {/* Graph Section - Focused White Background */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(255,255,255,0.05)]">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData} margin={{ top: 10, right: 0, left: -35, bottom: 0 }}>
                <XAxis 
                  dataKey="displayDate" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a1a1aa', fontSize: 9, fontWeight: '800' }}
                  interval={range === '7D' ? 0 : 4}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  domain={[0, yAxisMax]}
                  ticks={ticks}
                  tick={{ fill: '#a1a1aa', fontSize: 8, fontWeight: '800' }} 
                />
                <Tooltip 
                  content={<CustomTooltip />} 
                  cursor={{ fill: '#f4f4f5' }}
                />
                
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={range === '7D' ? 22 : undefined}>
                  {statsData.map((entry, index) => {
                    const isToday = entry.date === today;
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={isToday ? '#000000' : '#e4e4e7'} 
                        className="transition-all duration-500"
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Footnote */}
      <div className="pt-2">
        <p className="text-[10px] text-zinc-800 leading-relaxed uppercase tracking-[0.3em] font-black text-center opacity-50">
          Build Strength Daily
        </p>
      </div>
    </div>
  );
};

export default Statistics;

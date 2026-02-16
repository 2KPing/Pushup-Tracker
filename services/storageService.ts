
import { PushupEntry } from '../types';
import { getTodayStr } from '../utils/dateUtils';

const STORAGE_KEY = 'pushup_pro_data';

export const getHistory = (): PushupEntry[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveHistory = (history: PushupEntry[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const updateDailyCount = (date: string, delta: number): PushupEntry[] => {
  const history = getHistory();
  const index = history.findIndex(entry => entry.date === date);
  
  if (index !== -1) {
    history[index].count = Math.max(0, history[index].count + delta);
  } else if (delta > 0) {
    history.push({ date, count: delta });
  }
  
  saveHistory(history);
  return history;
};

export const getCountForDate = (date: string): number => {
  const history = getHistory();
  const entry = history.find(e => e.date === date);
  return entry ? entry.count : 0;
};

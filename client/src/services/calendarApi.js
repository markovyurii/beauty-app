import { API, authFetch } from '../api';

export const calendarApi = {
  getDaySchedule: async (date) => {
    try {
      const res = await authFetch(`${API.CALENDAR}/day?date=${date}`);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання розкладу дня:', error);
      return [];
    }
  },
  getAnalytics: async (date) => {
    try {
      const res = await authFetch(`${API.ANALYTICS}?date=${date}`);
      if (!res.ok) return { day: { total: 0 }, month: { total: 0 } };
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання аналітики:', error);
      return { day: { total: 0 }, month: { total: 0 } };
    }
  },
  getMonthStats: async (year, month) => {
    try {
      const res = await authFetch(
        `${API.CALENDAR}/month-stats?year=${year}&month=${month}`,
      );
      if (!res.ok) return {};
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання статистики місяця:', error);
      return {};
    }
  },
  getDaysOff: async () => {
    try {
      const res = await authFetch(`${API.CALENDAR}/day-off`);
      if (!res.ok) return { daysOff: [] };
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання вихідних днів:', error);
      return { daysOff: [] };
    }
  },
  toggleDayOff: async (date) => {
    try {
      const res = await authFetch(`${API.CALENDAR}/toggle-day-off`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date }),
      });
      if (!res.ok) return { success: false };
      return await res.json();
    } catch (error) {
      console.error('Помилка переключення вихідного дня:', error);
      return { success: false };
    }
  },
};

import { API, authFetch } from '../api';

export const clientApi = {
  getClients: async () => {
    try {
      const res = await authFetch(API.CLIENTS);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання клієнтів:', error);
      return [];
    }
  },
  deleteClient: async (id) => {
    try {
      const res = await authFetch(`${API.CLIENTS}/${id}`, {
        method: 'DELETE',
      });
      return res;
    } catch (error) {
      console.error('Помилка видалення клієнта:', error);
      return null;
    }
  },
  updateNotes: async (id, notes) => {
    try {
      const res = await authFetch(`${API.CLIENTS}/${id}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      if (!res.ok) return null;
      return res;
    } catch (error) {
      console.error('Помилка оновлення нотаток клієнта:', error);
      return null;
    }
  },
};

import { API, authFetch } from '../api';

export const serviceApi = {
  createService: async (serviceData) => {
    try {
      const res = await authFetch(API.SERVICES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData),
      });
      return res;
    } catch (error) {
      console.error('Помилка створення послуги:', error);
      return null;
    }
  },
  updateService: async (id, updatedData) => {
    try {
      const res = await authFetch(`${API.SERVICES}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      return res;
    } catch (error) {
      console.error('Помилка оновлення послуги:', error);
      return null;
    }
  },
  getServices: async () => {
    try {
      const res = await authFetch(API.SERVICES);
      return await res.json();
    } catch (error) {
      console.error('Помилка отримання послуг:', error);
      return [];
    }
  },
  deleteService: async (id) => {
    try {
      const res = await authFetch(`${API.SERVICES}/${id}`, {
        method: 'DELETE',
      });
      return res;
    } catch (error) {
      console.error('Помилка видалення послуги:', error);
      return null;
    }
  },
};

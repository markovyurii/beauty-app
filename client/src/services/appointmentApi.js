import { API, authFetch } from '../api';

export const appointmentApi = {
  createAppointment: async (appointmentData) => {
    try {
      const res = await authFetch(API.APPOINTMENTS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
      });
      return  res;
    } catch (error) {
      console.error('Помилка створення запису:', error);
      return null;
    }
  },
  updateAppointment: async (id, updatedData) => {
    try {
      const res = await authFetch(`${API.APPOINTMENTS}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      return  res;
    } catch (error) {
      console.error('Помилка оновлення запису:', error);
      return null;
    }
  },
  deleteAppointment: async (id) => {
    try {
      const res = await authFetch(`${API.APPOINTMENTS}/${id}`, {
        method: 'DELETE',
      });
      return res;
    } catch (error) {
      console.error('Помилка видалення запису:', error);
      return null;
    }
  },
};

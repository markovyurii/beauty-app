import { API } from '../api';


export const PublicApi = {
  getMasters: async () => {
    try {
      const res = await fetch(`${API.PUBLIC}/masters`);
      return await res.json();
    } catch (error) {
      console.error('Error fetching masters:', error);
      throw error;
    }
  },
  getServices: async (masterId) => {
    try {
      const res = await fetch(`${API.PUBLIC}/services?masterId=${masterId}`);
      return await res.json();
    } catch (error) {
      console.error('Error fetching services:', error);
      throw error;
    }
  },
  getSlots: async (masterId, date) => {
    try {
      const res = await fetch(
        `${API.PUBLIC}/slots?masterId=${masterId}&date=${date}`,
      );
      return await res.json();
    } catch (error) {
      console.error('Error fetching slots:', error);
      throw error;
    }
  },
  getPopularServices: async () => {
    try {
      const res = await fetch(`${API.PUBLIC}/popular-services`,);
      return await res.json();
    } catch(error) {
      console.error('error fetching popular services', error)
    }
  },
  bookAppointment: async (bookingData) => {
    try {
      const res = await fetch(`${API.PUBLIC}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });
      return await res.json();
    } catch (error) {
      console.error('Error booking appointment:', error);
      throw error;
    }
  },

};

const API_URL = import.meta.env.PROD
  ? 'https://beauty-app-8vlw.vercel.app'
  : '';

export const API = {
  SERVICES: `${API_URL}/api/services`,
  CLIENTS: `${API_URL}/api/clients`,
  APPOINTMENTS: `${API_URL}/api/appointments`,
  CALENDAR: `${API_URL}/api/calendar`,
  ANALYTICS: `${API_URL}/api/analytics`,
};

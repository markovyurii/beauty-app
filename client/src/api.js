const API_URL = import.meta.env.PROD
  ? 'https://beauty-app-8vlw.vercel.app'
  : '';

export const API = {
  AUTH: `${API_URL}/api/auth`,
  SERVICES: `${API_URL}/api/services`,
  CLIENTS: `${API_URL}/api/clients`,
  APPOINTMENTS: `${API_URL}/api/appointments`,
  CALENDAR: `${API_URL}/api/calendar`,
  ANALYTICS: `${API_URL}/api/analytics`,
  PUBLIC: `${API_URL}/api/public`,
};

export const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetch(url, { ...options, headers });
  if(response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  }
  return response;
}
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';  // твій FastAPI backend

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Додаємо токен до всіх запитів, якщо є
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authService = {
  async login(email, password) {
       try {
    console.log("🔐 Trying to log in...");
    const response = await api.post('/login/', { email, password });

    // Якщо Django повертає токен і користувача:
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      console.log("✅ Logged in successfully!");
    } else {
      console.warn("⚠️ No token received from server");
    }

    return response.data;
  } catch (error) {
    console.error("❌ Login failed:", error.response?.data || error.message);
    throw error;
  }
  },

  async register(username, email, password) {
    const response = await api.post('/auth/register', { 
      username, 
      email, 
      password 
    });
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));
  }
};

export default api;
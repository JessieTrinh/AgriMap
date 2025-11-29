import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';

// Get API URL from environment or use default
const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://10.0.2.2:8000';

interface LoginCredentials {
  username: string;
  password: string;
}

interface RegisterData {
  username: string;
  email: string;
  password1: string;
  password2: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

export const authService = {
  async login(credentials: LoginCredentials) {
    try {
      // Step 1: Get tokens
      const response = await axios.post(`${API_URL}/api/users/login/`, credentials);
      const { access, refresh } = response.data;
      
      // Step 2: Get user info using the access token
      const userResponse = await axios.get(`${API_URL}/api/users/me/`, {
        headers: { Authorization: `Bearer ${access}` }
      });
      const user = userResponse.data;
      
      // Step 3: Store everything
      await AsyncStorage.setItem('access_token', access);
      await AsyncStorage.setItem('refresh_token', refresh);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error: any) {
      console.error('Login error:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.detail || error.response?.data?.non_field_errors?.[0] || 'Login failed' 
      };
    }
  },

  async register(data: RegisterData) {
    try {
      // Step 1: Register user
      const response = await axios.post(`${API_URL}/api/users/register/`, data);
      
      // Step 2: Login to get tokens
      const loginResult = await this.login({
        username: data.username,
        password: data.password1
      });
      
      return loginResult;
    } catch (error: any) {
      console.error('Registration error:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data || 'Registration failed' 
      };
    }
  },

  async logout() {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');
    await AsyncStorage.removeItem('user');
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  async getAccessToken(): Promise<string | null> {
    return await AsyncStorage.getItem('access_token');
  },

  async refreshAccessToken(): Promise<boolean> {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (!refreshToken) return false;

      const response = await axios.post(`${API_URL}/api/users/token/refresh/`, {
        refresh: refreshToken
      });

      await AsyncStorage.setItem('access_token', response.data.access);
      return true;
    } catch {
      return false;
    }
  }
};

// Axios interceptor for automatic token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshed = await authService.refreshAccessToken();
      
      if (refreshed) {
        const token = await authService.getAccessToken();
        originalRequest.headers['Authorization'] = `Bearer ${token}`;
        return axios(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

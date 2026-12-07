import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  const isLocalhost =
    !envUrl ||
    envUrl.includes('localhost') ||
    envUrl.includes('127.0.0.1');

  if (!isLocalhost) {
    return envUrl.replace(/\/+$/, '');
  }

  if (Platform.OS !== 'web') {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      Constants.manifest2?.extra?.expoGo?.debuggerHost;
    if (hostUri) {
      const host = hostUri.split(':')[0];
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        return `http://${host}:5000`;
      }
    }
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000';
    }
  }

  return (envUrl || 'http://localhost:5000').replace(/\/+$/, '');
}

export const BASE_URL = resolveBaseUrl();

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 30000,
  headers: {
    "ngrok-skip-browser-warning": "true",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (config.headers?.delete) {
      config.headers.delete('Content-Type');
    } else if (config.headers) {
      delete config.headers['Content-Type'];
    }
  }

  return config;
});

export default api;
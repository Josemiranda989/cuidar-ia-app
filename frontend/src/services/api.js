import axios from 'axios';
import { API_URL } from '../config.js';
import { supabase, supabaseConfigError } from '../lib/supabase.js';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
  if (!supabase) throw new Error(supabaseConfigError);

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }

  return config;
});

export default api;

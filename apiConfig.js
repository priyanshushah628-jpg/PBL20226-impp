// Centralized Backend API URL configuration
// In local development, defaults to http://localhost:5000
// On Vercel / production, set VITE_API_URL in Environment Variables
export const BACKEND_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL.replace(/\/$/, '')
  : 'http://localhost:5000';

// Dynamic API Base URL configuration
// In development (localhost), it defaults to http://localhost:5005
// In production (Vercel), configure VITE_API_URL in Vercel Environment Variables to point to your deployed backend URL.

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5005';

// API Configuration
// Change this URL to switch between localhost and production backend

// Production backend (Render)
export const API_BASE_URL = 'https://studentconnectbackend.onrender.com/api';

// Local development backend (uncomment to use localhost)
// export const API_BASE_URL = 'http://localhost:4000/api';

// You can also use environment variables for more flexibility:
// export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://studentconnectbackend.onrender.com/api';

console.log('🌐 Using API URL:', API_BASE_URL);

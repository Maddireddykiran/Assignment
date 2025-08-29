// API configuration for consistent endpoint management
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
    ME: `${API_BASE_URL}/api/auth/me`,
  },
  
  // Organizations
  ORGANIZATIONS: {
    BASE: `${API_BASE_URL}/api/organizations`,
    ME: `${API_BASE_URL}/api/organizations/me`,
    JOIN_BY_NAME: `${API_BASE_URL}/api/organizations/join-by-name`,
  },
  
  // Services
  SERVICES: {
    BASE: `${API_BASE_URL}/api/services`,
    BY_ID: (id) => `${API_BASE_URL}/api/services/${id}`,
  },
  
  // Incidents
  INCIDENTS: {
    BASE: `${API_BASE_URL}/api/incidents`,
    BY_ID: (id) => `${API_BASE_URL}/api/incidents/${id}`,
    UPDATES: (id) => `${API_BASE_URL}/api/incidents/${id}/updates`,
  },
  
  // Teams
  TEAMS: {
    BASE: `${API_BASE_URL}/api/teams`,
    BY_ID: (id) => `${API_BASE_URL}/api/teams/${id}`,
    MEMBERS: (id) => `${API_BASE_URL}/api/teams/${id}/members`,
  },
  
  // Users
  USERS: {
    BASE: `${API_BASE_URL}/api/users`,
    BY_ID: (id) => `${API_BASE_URL}/api/users/${id}`,
    EXPORT_DATA: `${API_BASE_URL}/api/users/export-data`,
  },
  
  // Public API
  PUBLIC: {
    STATUS_PAGE: (orgSlug) => `${API_BASE_URL}/api/public/${orgSlug}`,
    INCIDENTS: (orgSlug) => `${API_BASE_URL}/api/public/${orgSlug}/incidents`,
  },
  
  // WebSocket
  WEBSOCKET: {
    STATUS_UPDATES: (orgSlug) => `ws://localhost:8000/api/ws/${orgSlug}`,
  }
};

export default API_ENDPOINTS;

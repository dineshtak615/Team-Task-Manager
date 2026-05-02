import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const client = axios.create({
  baseURL: API_URL,
});

// Add token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const auth = {
  signup: (data) => client.post('/auth/signup', data),
  login: (data) => client.post('/auth/login', data),
  getMe: () => client.get('/auth/me'),
};

// Projects endpoints
export const projects = {
  create: (data) => client.post('/projects', data),
  getAll: () => client.get('/projects'),
  getById: (id) => client.get(`/projects/${id}`),
  update: (id, data) => client.put(`/projects/${id}`, data),
  delete: (id) => client.delete(`/projects/${id}`),
  addMember: (id, data) => client.post(`/projects/${id}/members`, data),
  removeMember: (projectId, userId) => client.delete(`/projects/${projectId}/members/${userId}`),
};

// Tasks endpoints
export const tasks = {
  create: (data) => client.post('/tasks', data),
  getByProject: (projectId) => client.get(`/tasks/project/${projectId}`),
  getById: (id) => client.get(`/tasks/${id}`),
  update: (id, data) => client.put(`/tasks/${id}`, data),
  delete: (id) => client.delete(`/tasks/${id}`),
};

// Dashboard endpoints
export const dashboard = {
  getProjectStats: (projectId) => client.get(`/dashboard/project/${projectId}`),
  getUserStats: () => client.get('/dashboard/user/stats'),
};

export default client;

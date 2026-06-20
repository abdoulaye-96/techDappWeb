const axios = require('axios');

const api = axios.create({
  baseURL: process.env.SPRING_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
});

// Transmettre le token JWT au backend Spring
api.interceptors.request.use(config => {
  if (config.authHeader) {
    config.headers['Authorization'] = config.authHeader;
    delete config.authHeader;
  }
  return config;
});

module.exports = api;

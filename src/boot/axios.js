
import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:8000/',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  // Si token vide, null, undefined ou "null" → ON SUPPRIME le header
  if (!token || token === "null" || token === "undefined" || token.trim() === "") {
    delete config.headers.Authorization;
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

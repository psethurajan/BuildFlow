import axios from "axios";

// One central axios instance used by the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Before every request, attach the JWT token (if we have one) to the header.
// This is how the backend knows who is calling the API.
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("buildflow_user"));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;

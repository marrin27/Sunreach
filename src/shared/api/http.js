import axios from "axios";
import { getEnv } from "@/shared/config/env";

const http = axios.create({
  baseURL: getEnv("REACT_APP_API_URL", "http://localhost:3001/api"),
  timeout: 15000
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (r) => r,
  (error) => Promise.reject(error)
);

export default http;

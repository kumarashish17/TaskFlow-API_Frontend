import axios from "axios";

const API = axios.create({
  baseURL: "https://taskflow-api-b8d2.onrender.com/api",
});

API.interceptors.request.use((req) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      req.headers.Authorization = token;
    }
  }
  return req;
});

export default API;
import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";

// Helper function for logout logic (to be implemented elsewhere or imported)
// NOTE: For a clean separation, you should ideally trigger the logout action
// defined in your Zustand store (useAuthStore) here.
const logoutUser = () => {
  if (typeof window !== "undefined") {
    // 1. Clear tokens/user data
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // 2. Redirect only if not already on the auth page
    if (!window.location.pathname.startsWith("/auth")) {
      window.location.href = "/auth/login";
    }
  }
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  timeout: 20000,
});

// ===============================
// REQUEST INTERCEPTOR (Attach Token)
// ===============================
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");

    if (token) {
      // Ensure headers object exists and set Authorization
      // TypeScript safety: headers are already required to be present by InternalAxiosRequestConfig
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

// ===============================
// RESPONSE INTERCEPTOR (401 Logout)
// ===============================
api.interceptors.response.use(
  (res: AxiosResponse) => res,
  (err: AxiosError) => {
    // Check for 401 Unauthorized error
    if (err.response?.status === 401) {
      // Execute the centralized logout logic
      logoutUser();
    }

    return Promise.reject(err);
  }
);

export default api;
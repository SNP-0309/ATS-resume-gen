import axios from "axios";

const API_URL = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/auth`,
  withCredentials: true,
  timeout: 25000,
});

// Attach token from localStorage to every request
API_URL.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = async ({ name, email, password }) => {
  try {
    const response = await API_URL.post("/register", {
      name,
      email,
      password,
    });

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }

    return response.data;
  } catch (error) {
    if (error.code === "ECONNABORTED") {
      throw new Error("Server is taking too long to respond. Please try again.");
    }
    throw new Error(
      error.response?.data?.message || "Registration failed"
    );
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const response = await API_URL.post("/login", {
      email,
      password,
    });

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }

    return response.data;
  } catch (error) {
    if (error.code === "ECONNABORTED") {
      throw new Error("Server is taking too long to respond. Please try again.");
    }
    throw new Error(
      error.response?.data?.message || "Login failed"
    );
  }
};

export const logoutUser = async () => {
  try {
    const response = await API_URL.post("/logout");
    localStorage.removeItem("token");
    return response.data;
  } catch (error) {
    localStorage.removeItem("token"); // always clear on logout
    throw new Error(
      error.response?.data?.message || "Logout failed"
    );
  }
};

export const getUser = async () => {
  try {
    const response = await API_URL.get("/user", { timeout: 10000 });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch user"
    );
  }
};
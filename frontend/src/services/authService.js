import api from "./api";

const login = async (formData) => {
  const response = await api.post("/auth/login", formData);
  return response.data;
};

const register = async (formData) => {
  const response = await api.post("/auth/register", formData);
  return response.data;
};

const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

const checkAuth = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

const authService = {
  login,
  register,
  logout,
  checkAuth
};

export default authService;

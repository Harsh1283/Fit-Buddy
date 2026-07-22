import api from "./api";

const getTodayMeals = async () => {
  const response = await api.get("/meal/today");
  return response.data;
};

const logMeal = async (mealData) => {
  const response = await api.post("/meal/log", mealData);
  return response.data;
};

const getAllMeals = async (page = 1, limit = 20) => {
  const response = await api.get(`/meal/all?page=${page}&limit=${limit}`);
  return response.data;
};

const mealService = {
  getTodayMeals,
  logMeal,
  getAllMeals,
};

export default mealService;

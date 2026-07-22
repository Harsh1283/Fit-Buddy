import api from "./api";

const getTodayWorkouts = async () => {
  const response = await api.get("/workout/today");
  return response.data;
};

const logWorkout = async (workoutData) => {
  const response = await api.post("/workout/log", workoutData);
  return response.data;
};

const getAllWorkouts = async (page = 1, limit = 20) => {
  const response = await api.get(`/workout/all?page=${page}&limit=${limit}`);
  return response.data;
};

const workoutService = {
  getTodayWorkouts,
  logWorkout,
  getAllWorkouts,
};

export default workoutService;

import api from "./api";

const getTodaySummary = async () => {
  const response = await api.get("/summary/today");
  return response.data;
};

const dashboardService = {
  getTodaySummary,
};

export default dashboardService;

import api from "./api";

export const getMuscleGroups = async () => {
  const response = await api.get("/exercise/muscles");
  return response.data.data;
};

export const getExercisesByMuscle = async (muscle) => {
  const response = await api.get(`/exercise/muscle/${encodeURIComponent(muscle)}`);
  return response.data.data;
};

export const searchExercises = async (query) => {
  const response = await api.get("/exercise/search", {
    params: { q: query },
  });
  return response.data.data;
};

export const getExerciseVideo = async (exerciseName) => {
  const response = await api.get("/exercise/youtube", {
    params: { q: exerciseName },
  });
  return response.data.data;
};

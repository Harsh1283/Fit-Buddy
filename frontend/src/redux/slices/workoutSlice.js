import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import workoutService from "../../services/workoutService";

export const fetchTodayWorkouts = createAsyncThunk(
  "workout/fetchTodayWorkouts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await workoutService.getTodayWorkouts();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch workouts"
      );
    }
  }
);

export const logWorkoutEntry = createAsyncThunk(
  "workout/logWorkoutEntry",
  async (workoutData, { rejectWithValue }) => {
    try {
      const response = await workoutService.logWorkout(workoutData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to log workout"
      );
    }
  }
);

export const fetchWorkoutHistory = createAsyncThunk(
  "workout/fetchWorkoutHistory",
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await workoutService.getAllWorkouts(page, limit);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch workout history"
      );
    }
  }
);

const workoutSlice = createSlice({
  name: "workout",
  initialState: {
    todayWorkouts: null,
    workoutHistory: [],
    workoutPagination: null,
    isLoading: false,
    isHistoryLoading: false,
    isLogging: false,
    error: null,
    historyError: null,
    logError: null,
  },
  reducers: {
    clearWorkoutLogError: (state) => {
      state.logError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodayWorkouts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodayWorkouts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.todayWorkouts = action.payload;
      })
      .addCase(fetchTodayWorkouts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(logWorkoutEntry.pending, (state) => {
        state.isLogging = true;
        state.logError = null;
      })
      .addCase(logWorkoutEntry.fulfilled, (state) => {
        state.isLogging = false;
        state.logError = null;
      })
      .addCase(logWorkoutEntry.rejected, (state, action) => {
        state.isLogging = false;
        state.logError = action.payload;
      })
      .addCase(fetchWorkoutHistory.pending, (state) => {
        state.isHistoryLoading = true;
        state.historyError = null;
      })
      .addCase(fetchWorkoutHistory.fulfilled, (state, action) => {
        state.isHistoryLoading = false;
        state.workoutHistory = action.payload?.workouts || [];
        state.workoutPagination = action.payload?.pagination || null;
      })
      .addCase(fetchWorkoutHistory.rejected, (state, action) => {
        state.isHistoryLoading = false;
        state.historyError = action.payload;
      });
  },
});

export const { clearWorkoutLogError } = workoutSlice.actions;
export default workoutSlice.reducer;

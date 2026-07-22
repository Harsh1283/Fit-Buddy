import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import mealService from "../../services/mealService";

export const fetchTodayMeals = createAsyncThunk(
  "meal/fetchTodayMeals",
  async (_, { rejectWithValue }) => {
    try {
      const response = await mealService.getTodayMeals();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch meals"
      );
    }
  }
);

export const logMealEntry = createAsyncThunk(
  "meal/logMealEntry",
  async (mealData, { rejectWithValue }) => {
    try {
      const response = await mealService.logMeal(mealData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to log meal"
      );
    }
  }
);

export const fetchMealHistory = createAsyncThunk(
  "meal/fetchMealHistory",
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await mealService.getAllMeals(page, limit);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch meal history"
      );
    }
  }
);

const mealSlice = createSlice({
  name: "meal",

  initialState: {
    todayMeals: null,
    mealHistory: [],
    mealPagination: null,
    isLoading: false,
    isHistoryLoading: false,
    isLogging: false,
    error: null,
    historyError: null,
    logError: null,
  },

  reducers: {
    clearMealLogError: (state) => {
      state.logError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchTodayMeals.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodayMeals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.todayMeals = action.payload;
      })
      .addCase(fetchTodayMeals.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(logMealEntry.pending, (state) => {
        state.isLogging = true;
        state.logError = null;
      })
      .addCase(logMealEntry.fulfilled, (state) => {
        state.isLogging = false;
        state.logError = null;
      })
      .addCase(logMealEntry.rejected, (state, action) => {
        state.isLogging = false;
        state.logError = action.payload;
      })
      .addCase(fetchMealHistory.pending, (state) => {
        state.isHistoryLoading = true;
        state.historyError = null;
      })
      .addCase(fetchMealHistory.fulfilled, (state, action) => {
        state.isHistoryLoading = false;
        state.mealHistory = action.payload?.meals || [];
        state.mealPagination = action.payload?.pagination || null;
      })
      .addCase(fetchMealHistory.rejected, (state, action) => {
        state.isHistoryLoading = false;
        state.historyError = action.payload;
      });
  },
});

export const { clearMealLogError } = mealSlice.actions;
export default mealSlice.reducer;

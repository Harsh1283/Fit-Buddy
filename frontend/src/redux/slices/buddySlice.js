import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import buddyService from "../../services/buddyService";

export const fetchBuddyMatches = createAsyncThunk(
  "buddy/fetchBuddyMatches",
  async (params, { rejectWithValue }) => {
    try {
      const response = await buddyService.findBuddies(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch buddy matches"
      );
    }
  }
);

export const sendConnectionRequest = createAsyncThunk(
  "buddy/sendConnectionRequest",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await buddyService.sendBuddyRequest(userId);
      return {
        userId,
        request: response.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to send connection request"
      );
    }
  }
);

export const fetchMyBuddies = createAsyncThunk(
  "buddy/fetchMyBuddies",
  async (_, { rejectWithValue }) => {
    try {
      const response = await buddyService.getMyBuddies();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch buddies"
      );
    }
  }
);

export const fetchPendingRequests = createAsyncThunk(
  "buddy/fetchPendingRequests",
  async (_, { rejectWithValue }) => {
    try {
      const response = await buddyService.getPendingRequests();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch pending requests"
      );
    }
  }
);

export const respondToBuddyRequest = createAsyncThunk(
  "buddy/respondToBuddyRequest",
  async ({ buddyId, status }, { rejectWithValue }) => {
    try {
      const response = await buddyService.respondToRequest(buddyId, status);
      return {
        buddyId,
        status,
        request: response.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to respond to request"
      );
    }
  }
);

const buddySlice = createSlice({
  name: "buddy",
  initialState: {
    matches: [],
    myBuddies: [],
    pendingRequests: [],
    isLoading: false,
    buddiesLoading: false,
    pendingLoading: false,
    requestLoadingId: null,
    responseLoadingId: null,
    error: null,
    buddiesError: null,
    pendingError: null,
    requestError: null,
    responseError: null,
  },
  reducers: {
    clearBuddyError: (state) => {
      state.error = null;
      state.requestError = null;
      state.pendingError = null;
      state.responseError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuddyMatches.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBuddyMatches.fulfilled, (state, action) => {
        state.isLoading = false;
        state.matches = action.payload || [];
      })
      .addCase(fetchBuddyMatches.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(sendConnectionRequest.pending, (state, action) => {
        state.requestLoadingId = action.meta.arg;
        state.requestError = null;
      })
      .addCase(sendConnectionRequest.fulfilled, (state, action) => {
        state.requestLoadingId = null;
        state.matches = state.matches.filter(
          (match) => match._id !== action.payload.userId
        );
      })
      .addCase(sendConnectionRequest.rejected, (state, action) => {
        state.requestLoadingId = null;
        state.requestError = action.payload;
      })
      .addCase(fetchMyBuddies.pending, (state) => {
        state.buddiesLoading = true;
        state.buddiesError = null;
      })
      .addCase(fetchMyBuddies.fulfilled, (state, action) => {
        state.buddiesLoading = false;
        state.myBuddies = action.payload || [];
      })
      .addCase(fetchMyBuddies.rejected, (state, action) => {
        state.buddiesLoading = false;
        state.buddiesError = action.payload;
      })
      .addCase(fetchPendingRequests.pending, (state) => {
        state.pendingLoading = true;
        state.pendingError = null;
      })
      .addCase(fetchPendingRequests.fulfilled, (state, action) => {
        state.pendingLoading = false;
        state.pendingRequests = action.payload || [];
      })
      .addCase(fetchPendingRequests.rejected, (state, action) => {
        state.pendingLoading = false;
        state.pendingError = action.payload;
      })
      .addCase(respondToBuddyRequest.pending, (state, action) => {
        state.responseLoadingId = action.meta.arg.buddyId;
        state.responseError = null;
      })
      .addCase(respondToBuddyRequest.fulfilled, (state, action) => {
        state.responseLoadingId = null;
        state.pendingRequests = state.pendingRequests.filter(
          (request) => request._id !== action.payload.buddyId
        );
      })
      .addCase(respondToBuddyRequest.rejected, (state, action) => {
        state.responseLoadingId = null;
        state.responseError = action.payload;
      });
  },
});

export const { clearBuddyError } = buddySlice.actions;
export default buddySlice.reducer;

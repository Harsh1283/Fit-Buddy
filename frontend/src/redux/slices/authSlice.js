import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import authService from "../../services/authService.js"

const getUserFromStorage = () => {
    try {
        return JSON.parse(localStorage.getItem("user")) || null
    } catch {
        return null
    }
}

export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await authService.login(formData)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message || "Login failed"
            )
        }
    }
)

export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await authService.register(formData)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message || "Registration failed"
            )
        }
    }
)

export const logoutUser = createAsyncThunk(
    "auth/logoutUser",
    async (_, { rejectWithValue }) => {
        try {
            await authService.logout()
            return true
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message || "Logout failed"
            )
        }
    }
)
export const checkAuthStatus = createAsyncThunk(
  "auth/checkAuthStatus",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.checkAuth();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Not authenticated"
      );
    }
  }
)

const authSlice = createSlice({
    name: "auth",

    initialState: {
        user: getUserFromStorage(),
        accessToken: localStorage.getItem("accessToken") || null,
        refreshToken: localStorage.getItem("refreshToken") || null,
        isAuthenticated: !!localStorage.getItem("accessToken"),
        initialLoad: true,
        isLoading: false,
        error: null
    },

    reducers: {
        logout: (state) => {
            state.user = null
            state.accessToken = null
            state.refreshToken = null
            state.isAuthenticated = false
            state.isLoading = false
            state.error = null

            localStorage.removeItem("user")
            localStorage.removeItem("accessToken")
            localStorage.removeItem("refreshToken")
        },

        updateAccessToken: (state, action) => {
            state.accessToken = action.payload
            state.isAuthenticated = true
            localStorage.setItem("accessToken", action.payload)
        },

        clearError: (state) => {
            state.error = null
        }
    },

    extraReducers: (builder) => {
        builder
            // login
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.user = action.payload.user
                state.accessToken = action.payload.accessToken
                state.refreshToken = action.payload.refreshToken
                state.isAuthenticated = true
                state.error = null

                localStorage.setItem("user", JSON.stringify(action.payload.user))
                localStorage.setItem("accessToken", action.payload.accessToken)
                localStorage.setItem("refreshToken", action.payload.refreshToken)
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload
                state.isAuthenticated = false
            })

            // register
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(registerUser.fulfilled, (state) => {
                state.isLoading = false
                state.error = null
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload
            })

            // logout
            .addCase(logoutUser.pending, (state) => {
                state.isLoading = true
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null
                state.accessToken = null
                state.refreshToken = null
                state.isAuthenticated = false
                state.isLoading = false
                state.error = null

                localStorage.removeItem("user")
                localStorage.removeItem("accessToken")
                localStorage.removeItem("refreshToken")
            })
            .addCase(logoutUser.rejected, (state, action) => {
                state.user = null
                state.accessToken = null
                state.refreshToken = null
                state.isAuthenticated = false
                state.isLoading = false
                state.error = action.payload

                localStorage.removeItem("user")
                localStorage.removeItem("accessToken")
                localStorage.removeItem("refreshToken")
            })
            // check auth status
            .addCase(checkAuthStatus.pending, (state) => {
                state.initialLoad = true;
                })
            .addCase(checkAuthStatus.fulfilled, (state, action) => {
            state.initialLoad = false;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.error = null;
                })
                .addCase(checkAuthStatus.rejected, (state) => {
            state.initialLoad = false;
            state.user = getUserFromStorage();
            state.accessToken = localStorage.getItem("accessToken") || null;
            state.refreshToken = localStorage.getItem("refreshToken") || null;
            state.isAuthenticated = !!localStorage.getItem("accessToken");
                })
            }
            })

export const {
    logout,
    updateAccessToken,
    clearError
} = authSlice.actions

export default authSlice.reducer

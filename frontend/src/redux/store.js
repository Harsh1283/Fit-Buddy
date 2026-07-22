import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import dashboardReducer from "./slices/dashboardSlice";
import mealReducer from "./slices/mealSlice";
import workoutReducer from "./slices/workoutSlice";
import buddyReducer from "./slices/buddySlice";
import chatReducer from "./slices/chatSlice";


export const store = configureStore({
    reducer:{
        auth: authReducer,
        dashboard: dashboardReducer,
        meal: mealReducer,
        workout: workoutReducer,
        buddy: buddyReducer,
        chat: chatReducer,
    }
})

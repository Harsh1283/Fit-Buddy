import { Router } from "express";
import {
    logMeal,
    searchFood,
    getTodayMeals,
    getAllMeals,
    deleteMeal,
} from "../controllers/mealController.js";
import { verifytJWT } from "../middleware/authMiddleware.js";

const router = Router();

/**
 * All meal routes are protected - authenticate user before accessing
 */
router.use(verifytJWT);

/**
 * GET /api/meal/search?query=chicken
 * Search USDA API for food items
 * Returns top 5 foods with nutrition data
 */
router.get("/search", searchFood);

/**
 * POST /api/meal/log
 * Log a new meal with automatic nutrition data from USDA API
 * Body: { mealName, quantity, mealType }
 */
router.post("/log", logMeal);

/**
 * GET /api/meal/today
 * Get all meals logged today grouped by meal type
 * Includes daily nutrition totals
 */
router.get("/today", getTodayMeals);

/**
 * GET /api/meal/all?page=1&limit=10
 * Get all meals for user with pagination
 * Query params: page (default 1), limit (default 10)
 */
router.get("/all", getAllMeals);

/**
 * DELETE /api/meal/:id
 * Delete a meal by ID
 * Performs ownership verification
 */
router.delete("/:id", deleteMeal);

export default router;

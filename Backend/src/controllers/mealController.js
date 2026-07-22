import axios from "axios";
import Meal from "../models/Meal.js";
import { asyncHandler } from "../utils/asyncHandle.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// USDA API base URL and nutrient IDs for extraction
const USDA_API_BASE = "https://api.nal.usda.gov/fdc/v1";
const NUTRIENT_IDS = {
    calories: [1008, 2047, 2048], // Different sources for caloric data
    protein: [1003],
    carbs: [1005],
    fat: [1004],
    fiber: [1079],
    sugar: [2000],
    sodium: [1093],
};

const UNIT_TO_GRAMS = {
    g: 1,
    gram: 1,
    grams: 1,
    kg: 1000,
    ml: 1,
    cup: 240,
    bowl: 300,
    plate: 350,
    serving: 100,
    piece: 50,
    egg: 50,
    roti: 40,
    slice: 30,
    tbsp: 15,
    tsp: 5,
};

const roundNutritionValue = (value) => Math.round(value * 100) / 100;

const normalizeUnit = (unit = "serving") => unit.toString().trim().toLowerCase();

const estimateGrams = (amount = 1, unit = "serving") => {
    const safeAmount = Number(amount);
    const normalizedUnit = normalizeUnit(unit);
    const gramsPerUnit = UNIT_TO_GRAMS[normalizedUnit] || UNIT_TO_GRAMS.serving;

    if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
        throw new ApiError(400, "amount must be a positive number");
    }

    return roundNutritionValue(safeAmount * gramsPerUnit);
};

const scaleNutrition = (nutrition, multiplier) => {
    return Object.fromEntries(
        Object.entries(nutrition).map(([key, value]) => [
            key,
            roundNutritionValue((value || 0) * multiplier),
        ])
    );
};

/**
 * Helper function to extract nutrition values from USDA API response
 * The USDA API returns nutrition as an array of objects with nutrientId and value
 * We need to filter for specific nutrient IDs and return rounded values
 */
const extractNutrition = (foodNutrients) => {
    // Initialize nutrition object with defaults
    const nutrition = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
    };

    // If no food nutrients provided, return defaults
    if (!foodNutrients || !Array.isArray(foodNutrients)) {
        return nutrition;
    }

    // Iterate through food nutrients and match by nutrientId
    foodNutrients.forEach((nutrient) => {
        const { nutrientId, value } = nutrient;

        // Check each nutrient type and update if this is the first match
        if (
            NUTRIENT_IDS.calories.includes(nutrientId) &&
            nutrition.calories === 0
        ) {
            // Use first available calorie source
            nutrition.calories = Math.round(value * 100) / 100;
        } else if (
            NUTRIENT_IDS.protein.includes(nutrientId) &&
            nutrition.protein === 0
        ) {
            nutrition.protein = Math.round(value * 100) / 100;
        } else if (
            NUTRIENT_IDS.carbs.includes(nutrientId) &&
            nutrition.carbs === 0
        ) {
            nutrition.carbs = Math.round(value * 100) / 100;
        } else if (NUTRIENT_IDS.fat.includes(nutrientId) && nutrition.fat === 0) {
            nutrition.fat = Math.round(value * 100) / 100;
        } else if (
            NUTRIENT_IDS.fiber.includes(nutrientId) &&
            nutrition.fiber === 0
        ) {
            nutrition.fiber = Math.round(value * 100) / 100;
        } else if (
            NUTRIENT_IDS.sugar.includes(nutrientId) &&
            nutrition.sugar === 0
        ) {
            nutrition.sugar = Math.round(value * 100) / 100;
        } else if (
            NUTRIENT_IDS.sodium.includes(nutrientId) &&
            nutrition.sodium === 0
        ) {
            nutrition.sodium = Math.round(value * 100) / 100;
        }
    });

    return nutrition;
};

/**
 * Search USDA FoodData Central API for food items
 * Used internally by logMeal and searchFood controllers
 */
const searchUSDAFood = async (query, pageSize = 5) => {
    try {
        const response = await axios.get(`${USDA_API_BASE}/foods/search`, {
            params: {
                query,
                api_key: process.env.USDA_API_KEY,
                pageSize,
                dataType: "Survey (FNDDS),Foundation,SR Legacy",
            },
        });

        return response.data.foods || [];
    } catch (error) {
        // Log error but don't throw - we want to allow meal creation even if USDA fails
        console.error("USDA API Error:", error.message);
        return [];
    }
};

/**
 * POST /api/meal/log
 * Private route to log a meal with nutrition data
 * Searches USDA API for the meal and extracts nutrition info
 */
export const logMeal = asyncHandler(async (req, res) => {
    const { mealName, quantity, mealType, amount = 1, unit = "serving" } = req.body;

    // Step 1: Validate required fields
    if (!mealName || !mealType) {
        throw new ApiError(400, "mealName and mealType are required");
    }

    // Validate mealType is one of allowed values
    const validMealTypes = ["breakfast", "lunch", "dinner", "snack"];
    if (!validMealTypes.includes(mealType)) {
        throw new ApiError(400, `mealType must be one of: ${validMealTypes.join(", ")}`);
    }

    // Step 2: Search USDA API for nutrition data
    // Using top 1 result for direct search, or we could let user pick later
    const usdaResults = await searchUSDAFood(mealName, 1);

    let baseNutrition = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
    let usdaFdcId = null;
    let usdaName = null;
    const normalizedUnit = normalizeUnit(unit);
    const estimatedGrams = estimateGrams(amount, normalizedUnit);
    const multiplier = estimatedGrams / 100;

    // Step 3: Extract nutrition from top result if available
    if (usdaResults.length > 0) {
        const topFood = usdaResults[0];
        usdaFdcId = topFood.fdcId;
        usdaName = topFood.description;

        // Extract nutrition data using nutrientId mapping
        if (topFood.foodNutrients) {
            baseNutrition = extractNutrition(topFood.foodNutrients);
        }
    }

    const nutrition = scaleNutrition(baseNutrition, multiplier);
    const quantityLabel = quantity || `${amount} ${normalizedUnit}`;

    // Step 4: Create and save meal record to MongoDB
    // Using req.user._id from auth middleware (already attached to request)
    const meal = new Meal({
        user: req.user._id,
        mealName,
        quantity: quantityLabel,
        amount,
        unit: normalizedUnit,
        estimatedGrams,
        mealType,
        baseNutrition,
        nutrition,
        usdaFdcId,
        usdaName,
    });

    const savedMeal = await meal.save();

    // Step 5: Return saved meal with response metadata
    return res.status(201).json(
        new ApiResponse(201, {
            meal: savedMeal,
            matchedFood: usdaName,
            estimatedGrams,
            source: usdaName ? "USDA" : "Manual Entry",
        }, "Meal logged successfully")
    );
});

/**
 * GET /api/meal/search?query=chicken
 * Private route to search USDA API for food items
 * Returns top 5 results with clean nutrition data
 */
export const searchFood = asyncHandler(async (req, res) => {
    const { query } = req.query;

    // Step 1: Validate query parameter exists
    if (!query || query.trim().length === 0) {
        throw new ApiError(400, "Search query is required");
    }

    // Step 2: Fetch top 5 results from USDA API
    const foods = await searchUSDAFood(query.trim(), 5);

    // Step 3: Clean and format results for client
    const cleanResults = foods.map((food) => {
        const nutrition = extractNutrition(food.foodNutrients || []);

        return {
            fdcId: food.fdcId,
            name: food.description,
            brand: food.brandName || "N/A",
            nutrition,
            source: food.dataType || "USDA",
        };
    });

    // Step 4: Return formatted list
    return res.status(200).json(
        new ApiResponse(200, cleanResults, `Found ${cleanResults.length} foods`)
    );
});

/**
 * GET /api/meal/today
 * Private route to get all meals logged today
 * Groups meals by type and calculates daily totals
 */
export const getTodayMeals = asyncHandler(async (req, res) => {
    // Step 1: Get start and end of today (considering user's timezone)
    // Start of today at 00:00:00
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // End of today at 23:59:59
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // Step 2: Find all meals for current user within today's date range
    const todayMeals = await Meal.find({
        user: req.user._id,
        loggedAt: {
            $gte: startOfToday,
            $lte: endOfToday,
        },
    }).sort({ loggedAt: 1 });

    // Step 3: Calculate daily totals by summing all nutrition fields
    let dailyTotal = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
    };

    todayMeals.forEach((meal) => {
        dailyTotal.calories += meal.nutrition.calories || 0;
        dailyTotal.protein += meal.nutrition.protein || 0;
        dailyTotal.carbs += meal.nutrition.carbs || 0;
        dailyTotal.fat += meal.nutrition.fat || 0;
        dailyTotal.fiber += meal.nutrition.fiber || 0;
        dailyTotal.sugar += meal.nutrition.sugar || 0;
        dailyTotal.sodium += meal.nutrition.sodium || 0;
    });

    // Round all totals to 2 decimal places
    Object.keys(dailyTotal).forEach((key) => {
        dailyTotal[key] = Math.round(dailyTotal[key] * 100) / 100;
    });

    // Step 4: Group meals by mealType for better organization
    const mealsByType = {
        breakfast: [],
        lunch: [],
        dinner: [],
        snack: [],
    };

    todayMeals.forEach((meal) => {
        if (mealsByType.hasOwnProperty(meal.mealType)) {
            mealsByType[meal.mealType].push(meal);
        }
    });

    // Step 5: Return organized response with insights
    return res.status(200).json(
        new ApiResponse(200, {
            mealsByType,
            dailyTotal,
            totalMeals: todayMeals.length,
            date: new Date().toISOString().split("T")[0],
        }, "Today's meals retrieved successfully")
    );
});

/**
 * GET /api/meal/all?page=1&limit=10
 * Private route to get paginated list of all meals for user
 * Supports pagination with page and limit query params
 */
export const getAllMeals = asyncHandler(async (req, res) => {
    // Step 1: Parse pagination params with defaults
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // Validate pagination values
    if (page < 1 || limit < 1) {
        throw new ApiError(400, "Page and limit must be greater than 0");
    }

    // Step 2: Calculate skip for query
    // skip = number of documents to skip before returning results
    const skip = (page - 1) * limit;

    // Step 3: Fetch paginated meals sorted by most recent first
    const meals = await Meal.find({ user: req.user._id })
        .sort({ loggedAt: -1 })
        .skip(skip)
        .limit(limit);

    // Step 4: Get total count for pagination metadata
    const totalMeals = await Meal.countDocuments({ user: req.user._id });

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalMeals / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Step 5: Return meals with pagination object
    return res.status(200).json(
        new ApiResponse(200, {
            meals,
            pagination: {
                currentPage: page,
                totalPages,
                totalMeals,
                limit,
                hasNextPage,
                hasPrevPage,
            },
        }, "Meals retrieved successfully")
    );
});

/**
 * DELETE /api/meal/:id
 * Private route to delete a meal
 * Performs ownership check before deletion
 */
export const deleteMeal = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Step 1: Find meal by ID
    const meal = await Meal.findById(id);

    // Step 2: Verify meal exists
    if (!meal) {
        throw new ApiError(404, "Meal not found");
    }

    // Step 3: Verify ownership - ensure user can only delete their own meals
    // Convert to string for comparison in case of ObjectId
    if (meal.user.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to delete this meal");
    }

    // Step 4: Delete the meal
    await Meal.findByIdAndDelete(id);

    // Step 5: Return success response
    return res.status(200).json(
        new ApiResponse(200, null, "Meal deleted successfully")
    );
});

// Export all controllers
export default {
    logMeal,
    searchFood,
    getTodayMeals,
    getAllMeals,
    deleteMeal,
};

// Export helper functions for use in other controllers (e.g., photoController)
export { searchUSDAFood, extractNutrition };

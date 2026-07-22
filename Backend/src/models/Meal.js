import mongoose from "mongoose";

const mealSchema = new mongoose.Schema(
    {
        // Reference to user who logged this meal
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        // Name of the meal entered by user
        mealName: {
            type: String,
            required: true,
            trim: true,
        },
        // Human-readable quantity consumed (kept for older records and UI display)
        quantity: {
            type: String,
            default: "1 serving",
        },
        amount: {
            type: Number,
            default: 1,
        },
        unit: {
            type: String,
            default: "serving",
            trim: true,
        },
        estimatedGrams: {
            type: Number,
            default: 100,
        },
        baseNutrition: {
            calories: {
                type: Number,
                default: 0,
            },
            protein: {
                type: Number,
                default: 0,
            },
            carbs: {
                type: Number,
                default: 0,
            },
            fat: {
                type: Number,
                default: 0,
            },
            fiber: {
                type: Number,
                default: 0,
            },
            sugar: {
                type: Number,
                default: 0,
            },
            sodium: {
                type: Number,
                default: 0,
            },
        },
        // Type of meal for organization
        mealType: {
            type: String,
            enum: ["breakfast", "lunch", "dinner", "snack"],
            required: true,
        },
        // Nutrition information extracted from USDA API
        nutrition: {
            // Energy in kilocalories (kcal)
            calories: {
                type: Number,
                default: 0,
            },
            // Protein in grams
            protein: {
                type: Number,
                default: 0,
            },
            // Carbohydrates in grams
            carbs: {
                type: Number,
                default: 0,
            },
            // Total fat in grams
            fat: {
                type: Number,
                default: 0,
            },
            // Fiber in grams
            fiber: {
                type: Number,
                default: 0,
            },
            // Sugar in grams
            sugar: {
                type: Number,
                default: 0,
            },
            // Sodium in milligrams
            sodium: {
                type: Number,
                default: 0,
            },
        },
        // USDA FoodData Central ID for reference
        usdaFdcId: {
            type: Number,
            default: null,
        },
        // Original USDA food name
        usdaName: {
            type: String,
            default: null,
        },
        // URL to meal photo (uploaded separately)
        photoUrl: {
            type: String,
            default: null,
        },
        // When this meal was logged
        loggedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Meal", mealSchema);

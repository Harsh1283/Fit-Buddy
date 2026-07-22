import model from '../services/gemini.js'
import Meal from '../models/Meal.js'
import { asyncHandler } from '../utils/asyncHandle.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { searchUSDAFood, extractNutrition } from './mealController.js'


// ─────────────────────────────────────────
// HELPER — detect food using Gemini Vision
// WHY separate helper: clean and reusable for image analysis
// ─────────────────────────────────────────
const detectFoodWithGemini = async (buffer, mimeType) => {
    try {
        // Convert buffer to base64
        // WHY base64: Gemini API is HTTP based
        // HTTP can only send text
        // base64 converts binary image bytes to text
        console.log();
        
        const base64Image = buffer.toString('base64')

        const prompt = `
            Look at this food image carefully.
            Identify the food and estimate the quantity.
            Reply in ONLY this exact format: "quantity foodname"
            Examples:
            - "1 bowl dal chawal"
            - "2 roti sabzi"
            - "1 plate biryani"
            - "1 cup coffee"
            Rules:
            - Maximum 6 words
            - No explanation
            - No punctuation
            - Just quantity and food name
        `

        const result = await model.generateContent([
            {
                inlineData: {
                    mimeType, // "image/jpeg" etc
                    data: base64Image
                }
            },
            { text: prompt }
        ])

        const foodName = result.response.text().trim()

        if (!foodName) {
            throw new ApiError(400, 'Could not detect food in image')
        }

        return foodName

    } catch (error) {
        const statusCode = error.status || error.statusCode || 500
        throw new ApiError(statusCode, error.message || 'Gemini detection failed')
    }
}


// ─────────────────────────────────────────
// @desc   Upload photo → detect food → get calories
// @route  POST /api/photo/analyze
// @access Private
// ─────────────────────────────────────────
const analyzePhoto = asyncHandler(async (req, res) => {
    try {
        // 1. Check photo was uploaded
        if (!req.file) {
            throw new ApiError(400, 'Please upload a food photo')
        }

        const { mealType } = req.body

        if (!mealType) {
            throw new ApiError(400, 'Meal type is required')
        }

        // 2. Send photo directly to Gemini
        // WHY: no storage needed — just detect food
        const detectedFood = await detectFoodWithGemini(
            req.file.buffer,
            req.file.mimetype
        )

        // 3. Get nutrition from USDA using detected food name
        // REUSED from mealController
        const usdaResults = await searchUSDAFood(detectedFood, 1)

        let nutrition = {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
            sugar: 0,
            sodium: 0
        }
        let usdaName = null
        let usdaFdcId = null

        if (usdaResults.length > 0) {
            const topFood = usdaResults[0]
            usdaName = topFood.description
            usdaFdcId = topFood.fdcId

            // REUSED from mealController
            if (topFood.foodNutrients) {
                nutrition = extractNutrition(topFood.foodNutrients)
            }
        }

        // 4. Save meal to MongoDB
        // WHY save: user needs meal history and daily totals
        const meal = await Meal.create({
            user: req.user._id,
            mealName: detectedFood,        // what Gemini detected
            quantity: '1 serving',
            mealType,
            nutrition,
            usdaFdcId,
            usdaName,
            // WHY no photoUrl: we don't store photos
            // saves storage, simpler, no cloud service needed
        })

        return res.status(201).json(
            new ApiResponse(201, {
                meal,
                detection: {
                    geminiDetected: detectedFood,    // "1 bowl dal chawal"
                    usdaMatched: usdaName             // "DAL (LENTILS) AND RICE"
                },
                nutrition
            }, 'Food analyzed successfully')
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message || 'Server error')
    }
})


export { analyzePhoto }

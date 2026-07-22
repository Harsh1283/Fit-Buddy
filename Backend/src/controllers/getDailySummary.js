import Meal       from '../models/Meal.js'
import WorkoutLog from '../models/Workout.js'
import User       from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandle.js'
import { ApiError }     from '../utils/ApiError.js'
import { ApiResponse }  from '../utils/ApiResponse.js'

const calculateGoal = (user) => {
    const { weight, height, age, gender, goal } = user

    let bmr
    if (gender === 'female') {
        bmr = 447.6 + (9.2 * weight) + (3.1 * height) - (4.3 * age)
    } else {
        bmr = 88.36 + (13.4 * weight) + (4.8 * height) - (5.7 * age)
    }

    let goalCalories
    if (goal === 'lose weight')  goalCalories = Math.round(bmr * 1.2 - 500)
    if (goal === 'gain muscle')  goalCalories = Math.round(bmr * 1.4 + 300)
    if (goal === 'maintain')     goalCalories = Math.round(bmr * 1.3)

    return goalCalories
}

const getDailySummary = asyncHandler(async (req, res) => {
    try {
        const user = await User.findById(req.user._id)

        const startOfDay = new Date()
        startOfDay.setHours(0, 0, 0, 0)

        const endOfDay = new Date()
        endOfDay.setHours(23, 59, 59, 999)

        const meals = await Meal.find({
            user:     req.user._id,
            loggedAt: { $gte: startOfDay, $lte: endOfDay }
        })

        const workouts = await WorkoutLog.find({
            user:     req.user._id,
            loggedAt: { $gte: startOfDay, $lte: endOfDay }
        })

        const consumed = parseFloat(
            meals.reduce((total, meal) => total + (meal.nutrition?.calories || 0), 0).toFixed(2)
        )

        const protein = parseFloat(
            meals.reduce((total, meal) => total + (meal.nutrition?.protein || 0), 0).toFixed(2)
        )

        const carbs = parseFloat(
            meals.reduce((total, meal) => total + (meal.nutrition?.carbs || 0), 0).toFixed(2)
        )

        const fat = parseFloat(
            meals.reduce((total, meal) => total + (meal.nutrition?.fat || 0), 0).toFixed(2)
        )

        const burned = parseFloat(
            workouts.reduce((total, w) => total + (w.caloriesBurned || 0), 0).toFixed(2)
        )

        const goalCalories   = calculateGoal(user)
        const netCalories    = parseFloat((consumed - burned).toFixed(2))
        const remaining      = Math.max(0,parseFloat((goalCalories - consumed - burned).toFixed(2)))
        const progressPercent = Math.min(Math.round(((consumed + burned) / goalCalories) * 100), 100)

        let status
        if (netCalories < goalCalories - 200)      status = 'Calorie Deficit 🔥'
        else if (netCalories > goalCalories + 200)  status = 'Calorie Surplus 📈'
        else                                        status = 'Balanced ✅'

        const musclesTrained = [...new Set(workouts.map(w => w.muscleGroup))]

        return res.status(200).json(
            new ApiResponse(200, {
                date: new Date().toDateString(),
                goal: goalCalories,
                food: {
                    consumed,
                    totalMeals: meals.length,
                    protein,
                    carbs,
                    fat
                },
                workout: {
                    burned,
                    totalWorkouts:  workouts.length,
                    musclesTrained
                },
                summary: {
                    netCalories,
                    remaining,
                    progressPercent,
                    status
                }
            }, 'Daily summary fetched')
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message)
    }
})

export { getDailySummary }
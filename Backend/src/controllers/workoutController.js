import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandle.js";
import WorkoutLog from "../models/Workout.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {ApiError} from "../utils/ApiError.js"



const MET_VALUES = {
    // Chest
    'bench press':        5.0,
    'push up':            3.8,
    'chest fly':          4.0,
    // Back
    'deadlift':           6.0,
    'pull up':            4.0,
    'bent over row':      5.0,
    // Legs
    'squat':              5.0,
    'leg press':          4.5,
    'lunges':             4.0,
    // Shoulders
    'shoulder press':     4.0,
    'lateral raise':      3.5,
    // Arms
    'bicep curl':         3.5,
    'tricep pushdown':    3.5,
    // Cardio
    'running':            8.0,
    'cycling':            6.0,
    'jumping jacks':      7.0,
    // Default
    'default':            4.0   // unknown exercise
}

const toKg = (value, unit = 'kg') => {
    const number = Number(value) || 0
    return unit === 'lb' ? number * 0.453592 : number
}

const toKm = (value, unit = 'km') => {
    const number = Number(value) || 0
    return unit === 'mi' ? number * 1.60934 : number
}

const getStrengthIntensity = (volume) => {
    if (volume > 6000) return 1.3
    if (volume > 3000) return 1.2
    if (volume > 1000) return 1.1
    return 1
}

const getCardioIntensity = (distanceKm, duration) => {
    if (!distanceKm || !duration) return 1

    const speedKmh = distanceKm / (duration / 60)

    if (speedKmh >= 12) return 1.35
    if (speedKmh >= 9) return 1.2
    if (speedKmh >= 6) return 1.1
    return 1
}

const logWorkout=asyncHandler(async(req,res)=>{
    const user= req.user;

    const{weight}=req.user;
    const{
        exerciseName,
        muscleGroup,
        sets = 1,
        reps = 1,
        duration,
        equipment,
        workoutType = muscleGroup === 'cardio' ? 'cardio' : 'strength',
        weightUsed = 0,
        weightUnit = 'kg',
        distance = 0,
        distanceUnit = 'km'
    }=req.body;

    if (!exerciseName || !muscleGroup || !duration) {
        throw new ApiError(400, 'exerciseName, muscleGroup and duration are required')
    }

    const metValue= MET_VALUES[exerciseName.toLowerCase()] || MET_VALUES['default']

    if (!metValue){
        throw new ApiError(400, 'Unknown exercise. Please provide a valid exercise name.')
    }

    const normalizedWorkoutType = workoutType === 'cardio' ? 'cardio' : 'strength'
    const liftedKg = toKg(weightUsed, weightUnit)
    const distanceKm = toKm(distance, distanceUnit)
    const volume = normalizedWorkoutType === 'strength'
        ? parseFloat((liftedKg * Number(sets) * Number(reps)).toFixed(2))
        : 0

    const intensityMultiplier = normalizedWorkoutType === 'cardio'
        ? getCardioIntensity(distanceKm, Number(duration))
        : getStrengthIntensity(volume)

    const baseCalories = metValue * weight * (Number(duration) / 60)
    const caloriesBurned=parseFloat((baseCalories * intensityMultiplier).toFixed(2))
    
    const workoutlog=await WorkoutLog.create({
        user:user._id,
        exerciseName,
        muscleGroup,
        equipment,
        workoutType: normalizedWorkoutType,
        weightUsed: Number(weightUsed) || 0,
        weightUnit,
        volume,
        distance: Number(distance) || 0,
        distanceUnit,
        intensityMultiplier,
        sets,
        reps,
        duration,
        caloriesBurned,
        metValue  

    })
    return res.status(201).json(
        new ApiResponse(201,
            {workoutlog,caloriesBurned},
            'Workout logged successfully'))
})

const getTodayWorkouts = asyncHandler(async (req, res) => {
  const startofDay = new Date();
  startofDay.setHours(0, 0, 0, 0);

  const endofDay = new Date();
  endofDay.setHours(23, 59, 59, 999);

  const workouts = await WorkoutLog.find({
    user: req.user._id,
    loggedAt: {
      $gte: startofDay,
      $lte: endofDay,
    },
  }).sort({ loggedAt: -1 });

  const totalCaloriesBurned = parseFloat(
    workouts.reduce((total, w) => total + (w.caloriesBurned || 0), 0).toFixed(2)
  );

  const bywhichMuscleGroup = workouts.reduce((groups, workout) => {
    const muscle = workout.muscleGroup || "other";

    if (!groups[muscle]) {
      groups[muscle] = [];
    }

    groups[muscle].push(workout);
    return groups;
  }, {});

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        workouts,
        bywhichMuscleGroup,
        totalCaloriesBurned,
        totalWorkouts: workouts.length,
      },
      "Today workouts fetched"
    )
  );
});


const getAllWorkouts = asyncHandler(async (req, res) => {
    try {
        const page  = parseInt(req.query.page)  || 1
        const limit = parseInt(req.query.limit) || 10
        const skip  = (page - 1) * limit

        const workouts = await WorkoutLog.find({ user: req.user._id })
            .sort({ loggedAt: -1 })
            .skip(skip)
            .limit(limit)

        const totalWorkouts = await WorkoutLog.countDocuments({ user: req.user._id })

        return res.status(200).json(
            new ApiResponse(200, {
                workouts,
                pagination: {
                    currentPage: page,
                    totalPages:  Math.ceil(totalWorkouts / limit),
                    totalWorkouts,
                    hasNextPage: page < Math.ceil(totalWorkouts / limit),
                    hasPrevPage: page > 1
                }
            }, 'All workouts fetched')
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message)
    }
})



const deleteWorkout = asyncHandler(async (req, res) => {
    try {
        const workout = await WorkoutLog.findById(req.params.id)

        if (!workout) {
            throw new ApiError(404, 'Workout not found')
        }

        // ownership check — only delete your own workout
        if (workout.user.toString() !== req.user._id.toString()) {
            throw new ApiError(403, 'Not authorized to delete this workout')
        }

        await workout.deleteOne()

        return res.status(200).json(
            new ApiResponse(200, {}, 'Workout deleted successfully')
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message)
    }
})


export { logWorkout, getTodayWorkouts, getAllWorkouts, deleteWorkout }

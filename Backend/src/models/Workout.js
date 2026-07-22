import mongoose from 'mongoose'

const workoutLogSchema = new mongoose.Schema({
    user: {
        type:     mongoose.Schema.Types.ObjectId,
        ref:      'User',
        required: true
    },
    exerciseName: {
        type:     String,
        required: true,
        trim:     true        // "Bench Press"
    },
    muscleGroup: {
        type:     String,
        required: true        // "chest"
    },
    equipment: {
        type:    String,
        default: 'body weight' // "barbell", "dumbbell" etc
    },
    workoutType: {
        type:    String,
        enum:    ['strength', 'cardio'],
        default: 'strength'
    },
    weightUsed: {
        type:    Number,
        default: 0
    },
    weightUnit: {
        type:    String,
        enum:    ['kg', 'lb'],
        default: 'kg'
    },
    volume: {
        type:    Number,
        default: 0
        // strength volume = weightUsed × sets × reps
    },
    distance: {
        type:    Number,
        default: 0
    },
    distanceUnit: {
        type:    String,
        enum:    ['km', 'mi'],
        default: 'km'
    },
    intensityMultiplier: {
        type:    Number,
        default: 1
    },
    sets: {
        type:    Number,
        default: 1
    },
    reps: {
        type:    Number,
        default: 1
    },
    duration: {
        type:     Number,     // in minutes
        required: true
    },
    caloriesBurned: {
        type:    Number,
        default: 0
        // WHY: calculated using MET formula
        // MET × weight(kg) × duration(hours)
    },
    metValue: {
        type:    Number,
        default: 5
        // WHY store it: if user weight changes
        // we have original MET for reference
    },
    loggedAt: {
        type:    Date,
        default: Date.now
    }
}, { timestamps: true })

const WorkoutLog = mongoose.model('WorkoutLog', workoutLogSchema)
export default WorkoutLog;

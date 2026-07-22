import axios          from 'axios'
import { asyncHandler } from '../utils/asyncHandle.js'
import { ApiError }     from '../utils/ApiError.js'
import { ApiResponse }  from '../utils/ApiResponse.js'


const rapidApiHeaders = {
    'X-RapidAPI-Key':  process.env.EXERCISEDB_API_KEY,
    'X-RapidAPI-Host': process.env.EXERCISEDB_HOST
}

const formatExercise = (ex) => ({
    id:               ex.id,
    name:             ex.name,
    muscle:           ex.bodyPart,
    targetMuscle:     ex.target,
    equipment:        ex.equipment,
    gifUrl:           ex.gifUrl,
    instructions:     ex.instructions || [],
    description:      ex.description,
    difficulty:       ex.difficulty,
    category:         ex.category,
    secondaryMuscles: ex.secondaryMuscles || []
})


const getMuscleGroups = asyncHandler(async (req, res) => {
    
    try {
        console.log("🔥 getMuscleGroups called");
        //debug
        const rapidApiHeaders = {
        'X-RapidAPI-Key':  process.env.EXERCISEDB_API_KEY,
        'X-RapidAPI-Host': process.env.EXERCISEDB_HOST
}
        const response = await axios.get(
             'https://exercisedb.p.rapidapi.com/exercises/bodyPartList',
             { headers: rapidApiHeaders }
        )
        if(!response.data || response.data.length === 0) {
            throw new ApiError(404, 'No muscle groups found')
        }
        return res.status(200).json(
            new ApiResponse(200, response.data, 'Muscle groups fetched')
        )

    } catch (error) {
            return res.status(error.response?.status || 500).json({
            success: false,
            message: error.response?.data?.message || error.message || "Something went wrong",
            errors: error.response?.data?.errors || []
    });
  }
});
    




// ─────────────────────────────────────────
// @desc   Get exercises by muscle group
// @route  GET /api/exercise/muscle/:muscle
// @access Private
// Example: /api/exercise/muscle/chest
// ─────────────────────────────────────────
const getExercisesByMuscle = asyncHandler(async (req, res) => {
    try {
        const rapidApiHeaders = {
    'X-RapidAPI-Key':  process.env.EXERCISEDB_API_KEY,
    'X-RapidAPI-Host': process.env.EXERCISEDB_HOST
        }
        const { muscle } = req.params

        const response = await axios.get(
            `https://exercisedb.p.rapidapi.com/exercises/bodyPart/${muscle}`,
            {
                headers: rapidApiHeaders,
                params: {
                    limit:  20,   // don't send 1000 exercises at once
                    offset: req.query.offset || 0  // for pagination
                }
            }
        )

        if (!response.data || response.data.length === 0) {
            throw new ApiError(404, `No exercises found for ${muscle}`)
        }

        
        const exercises = response.data.map(formatExercise)

        return res.status(200).json(
            new ApiResponse(200, exercises, `Exercises for ${muscle} fetched`)
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message)
    }
})


// ─────────────────────────────────────────
// @desc   Search exercises by name
// @route  GET /api/exercise/search?q=bench press
// @access Private
// ─────────────────────────────────────────
const searchExercise = asyncHandler(async (req, res) => {
    try {
        const rapidApiHeaders = {
    'X-RapidAPI-Key':  process.env.EXERCISEDB_API_KEY,
    'X-RapidAPI-Host': process.env.EXERCISEDB_HOST
    }
        const { q } = req.query

        if (!q) {
            throw new ApiError(400, 'Search query is required')
        }

        const response = await axios.get(
            `https://exercisedb.p.rapidapi.com/exercises/name/${q.toLowerCase()}`,
            {
                headers: rapidApiHeaders,
                params:  { limit: 10 }
            }
        )

        if (!response.data || response.data.length === 0) {
            throw new ApiError(404, `No exercises found for "${q}"`)
        }

        const exercises = response.data.map(formatExercise)

        return res.status(200).json(
            new ApiResponse(200, exercises, 'Exercises found')
        )

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message)
    }
})


const getExerciseVideo = asyncHandler(async (req, res) => {
    const { q } = req.query

    if (!q) {
        throw new ApiError(400, 'Exercise name is required')
    }

    if (!process.env.YOUTUBE_API_KEY) {
        throw new ApiError(500, 'YouTube API key is not configured')
    }

    try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
            params: {
                part:              'snippet',
                q:                 `${q} exercise tutorial proper form`,
                type:              'video',
                videoEmbeddable:   'true',
                videoDuration:     'medium',
                relevanceLanguage: 'en',
                regionCode:        'US',
                order:             'relevance',
                maxResults:        1,
                key:               process.env.YOUTUBE_API_KEY
            }
        })

        const item = response.data?.items?.[0]

        if (!item?.id?.videoId) {
            throw new ApiError(404, `No video found for "${q}"`)
        }

        const video = {
            videoId:   item.id.videoId,
            title:     item.snippet?.title || `${q} exercise tutorial`,
            thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url
        }

        return res.status(200).json(
            new ApiResponse(200, video, 'Exercise video fetched')
        )
    } catch (error) {
        if (error instanceof ApiError) {
            throw error
        }

        throw new ApiError(
            error.response?.status || 500,
            error.response?.data?.error?.message || error.message || 'Failed to fetch exercise video'
        )
    }
})


export { getMuscleGroups, getExercisesByMuscle, searchExercise, getExerciseVideo }

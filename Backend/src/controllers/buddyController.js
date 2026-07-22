import User from "../models/User.js";
import Buddy from "../models/Buddy.js";
import { asyncHandler } from "../utils/asyncHandle.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// match score
const calculateMatchScore=(curruser,buddy)=>{
    let score=0;

    if (curruser.city?.toLowerCase().trim() === buddy.city?.toLowerCase().trim()) score+=30;
    if (curruser.goal === buddy.goal) score+=30;

    if (curruser.gymName && buddy.gymName && curruser.gymName.toLowerCase().trim() === buddy.gymName.toLowerCase().trim()) score+=20;

    const sharedDays = curruser.workoutTime?.days?.filter(
        d => buddy.workoutTime?.days?.includes(d)
    ) || [];

    if (sharedDays.length > 0) score += 10;
 
    return score;

}

// find buddies
const findbudddies=asyncHandler(async(req,res)=>{
    try {
        const user=req.user;
    
        const {day}=req.query;
    
        const city = user.city?.trim();

        const filter={
            city: { $regex: `^${city}$`, $options: "i" },
            _id:{$ne: user._id}
        }
    
        let users = await User.find(filter).select("-password -email");
    
        if (day) {
        users = users.filter(u =>
            u.workoutTime?.days?.includes(day.toLowerCase())
        );
                }
        
        const existing = await Buddy.find({
                $or: [
                    { requester: user._id },
                    { receiver: user._id }
                ]
            });
    
            const excludedIds = existing.map(b => {
                if (b.requester.toString() === user._id.toString()) {
                     return b.receiver.toString();  // I'm requester → exclude receiver
                }
                return b.requester.toString();     // I'm receiver → exclude requester
            });
    
            users = users.filter(
                u => !excludedIds.includes(u._id.toString())
            );
    
            let result = users.map(u => ({
                ...u._doc,
                matchScore: calculateMatchScore(user, u)
            }));
    
            result.sort((a, b) => b.matchScore - a.matchScore);
    
            return res.status(200).json(
                new ApiResponse(200, result, "Buddies found")
            );
    
    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
    

})

//  SEND REQUEST
const sendRequest = asyncHandler(async (req, res) => {
    try {
        const sender = req.user._id;
        const receiver = req.params.userId;

        if (sender.toString() === receiver) {
            throw new ApiError(400, "Cannot send to yourself");
        }

        const userExists = await User.findById(receiver);
        if (!userExists) {
            throw new ApiError(404, "User not found");
        }

        const exists = await Buddy.findOne({
            $or: [
                { requester: sender, receiver },
                { requester: receiver, receiver: sender }
            ]
        });

        if (exists) {
            throw new ApiError(400, "Request already exists");
        }

        const buddy = await Buddy.create({
            requester: sender,
            receiver
        });

        return res.status(201).json(
            new ApiResponse(201, buddy, "Request sent")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


//  RESPOND REQUEST
const respondToRequest = asyncHandler(async (req, res) => {
    try {
        const { buddyId } = req.params
        const { status } = req.body;

        const buddy = await Buddy.findById(buddyId);

        if (!buddy) throw new ApiError(404, "Not found");

        if (buddy.receiver.toString() !== req.user._id.toString()) {
            throw new ApiError(403, "Not allowed");
        }

        if (buddy.status !== "pending") {
            throw new ApiError(400, "Already responded");
        }

        if (!["accepted", "rejected"].includes(status)) {
            throw new ApiError(400, "Invalid status");
        }

        buddy.status = status;
        await buddy.save();

        return res.status(200).json(
            new ApiResponse(200, buddy, "Updated")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


//  GET MY BUDDIES
const getMyBuddies = asyncHandler(async (req, res) => {
    try {
        const userId = req.user._id;

        const buddies = await Buddy.find({
            status: "accepted",
            $or: [{ requester: userId }, { receiver: userId }]
        }).populate("requester receiver", "username city goal gymName workoutTime");

        const result = buddies.map(b => {
            const other =
                b.requester._id.toString() === userId.toString()
                    ? b.receiver
                    : b.requester;

            const sharedDays = req.user.workoutTime?.days?.filter(
                d => other.workoutTime?.days?.includes(d)
            ) || [];

            return { ...other._doc, sharedDays };
        });

        return res.status(200).json(
            new ApiResponse(200, result, "My buddies")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


//  PENDING REQUESTS
const getPendingRequests = asyncHandler(async (req, res) => {
    try {
        const requests = await Buddy.find({
            receiver: req.user._id,
            status: "pending"
        }).populate("requester", "username city goal gymName workoutTime");

        return res.status(200).json(
            new ApiResponse(200, requests, "Pending requests")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


// CANCEL REQUEST
const cancelRequest = asyncHandler(async (req, res) => {
    try {
        const { buddyId } = req.params;

        const buddy = await Buddy.findById(buddyId);

        if (!buddy) throw new ApiError(404, "Not found");

        if (buddy.requester.toString() !== req.user._id.toString()) {
            throw new ApiError(403, "Not allowed");
        }

        if (buddy.status !== "pending") {
            throw new ApiError(400, "Cannot cancel");
        }

        await Buddy.findByIdAndDelete(buddyId);

        return res.status(200).json(
            new ApiResponse(200, null, "Cancelled")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


//  UPDATE GYM PROFILE
 const updateGymProfile = asyncHandler(async (req, res) => {
    try {
        const { gymName, workoutTiming } = req.body;

        const validDays = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];

        if (workoutTiming?.days) {
            const invalid = workoutTiming.days.filter(d => !validDays.includes(d));
            if (invalid.length) {
                throw new ApiError(400, "Invalid days");
            }
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { gymName, workoutTiming },
             { returnDocument: "after" }
        ).select("-password");

        return res.status(200).json(
            new ApiResponse(200, user, "Profile updated")
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message);
    }
});


export{
    findbudddies,
    sendRequest,
    respondToRequest,
    getMyBuddies,
    getPendingRequests,
    cancelRequest,
    updateGymProfile
}

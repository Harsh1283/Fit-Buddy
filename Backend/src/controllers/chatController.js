import Buddy from "../models/Buddy.js";
import Message from "../models/Messages.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandle.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const getChatHistory = asyncHandler(async(req,res)=>{
    const buddyId=req.params.buddyId;
    const userId =req.user._id.toString();

    const roomId= [userId,buddyId].sort().join("_");

    const isBuddy=await Buddy.findOne({
        status: 'accepted',
    $or: [
        { requester: userId, receiver: buddyId },
        { requester: buddyId, receiver: userId }
    ]
    })

    if(!isBuddy){
        throw new ApiError(403,"You are not buddies with this user")
    }


    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) ||20;
    const skip = (page - 1) * limit;

    const messages=await Message.find({roomId})
        .sort({createdAt:1})
        .skip(skip)
        .limit(limit) 

        const totalMessages = await Message.countDocuments({ roomId })

        return res.status(200).json(
            new ApiResponse(200, {
                    messages,
                    pagination: {
                        currentPage:   page,
                        totalPages:    Math.ceil(totalMessages / limit),
                        totalMessages,
                        hasNextPage:   page < Math.ceil(totalMessages / limit),
                        hasPrevPage:   page > 1
        }
    }, 'Chat history fetched')
)

})

const markAsSeen = asyncHandler(async (req, res) => {
    const buddyId = req.params.buddyId;
    const userId = req.user._id.toString();

    const roomId = [userId, buddyId].sort().join("_");

    // Update all unread messages where receiver is the current user
    const result = await Message.updateMany(
        {
            roomId,
            receiver: userId,
            isRead: false
        },
        { $set: { isRead: true } }
    );

    return res.status(200).json(
        new ApiResponse(200, {
            modifiedCount: result.modifiedCount
        }, 'All unread messages marked as seen')
    );
});

const getUnreadCount = asyncHandler(async (req, res) => {
    const userId = req.user._id.toString();

    const unreadCount = await Message.countDocuments({
        receiver: userId,
        isRead: false
    });

    return res.status(200).json(
        new ApiResponse(200, { unreadCount }, 'Unread messages count fetched')
    );
});

export {
    getChatHistory,
    markAsSeen,
    getUnreadCount
}
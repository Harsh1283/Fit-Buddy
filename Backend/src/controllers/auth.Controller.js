import User from "../models/User.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { asyncHandler } from "../utils/asyncHandle.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";
import { ApiResponse } from "../utils/ApiResponse.js";



const generateAccessTokenandRefreshToken=async(userid)=>{

    const user=await User.findById(userid)

    const accessToken= user.generateAccessToken();
    const refreshToken= user.generateRefreshToken();

    user.refreshToken=refreshToken;
    await user.save({validateBeforeSave:false})

    return {accessToken,refreshToken}
}
 const registerUser = asyncHandler(async (req,res)=>{
        const { Username, email, age, password, city, goal , weight , height , gender } = req.body

        if (!Username || !email || !age || !password || !city || !goal || !weight || !height || !gender){
            throw new ApiError(400,"all fields are required")
        }

     const existingUser= await User.findOne({email})

     if (existingUser){
      throw new ApiError(409,"User with this email is already exists")
     }

     const hashedPassword = await bcrypt.hash(password,10);

     const user = await User.create({
          username:Username.toLowerCase(),
          email,
          age,
          password:hashedPassword,
          city,
          goal,
            weight,
            height,
            gender
     })

     const createdUser= await User.findById(user._id).select("-password");

        if(!createdUser){
            throw new ApiError(500,"Something went wrong while registring the user")
        }

        return res.status(201).json(
            new ApiResponse(201,createdUser,"user created successfully")
        )
})

const loginUser = asyncHandler(async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate fields
        if (!email || !password) {
            throw new ApiError(400, 'Email and password are required');
        }

        // 2. Find user by email
        // WHY +password: we used .select('-password') in schema
        // so by default password is hidden — we need it here to compare
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            throw new ApiError(404, 'User not found with this email');
        }

        // 3. Compare password with hashed password
        // WHY bcrypt.compare: you can't unhash — bcrypt re-hashes
        // and compares internally
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw new ApiError(401, 'Invalid credentials');
        }

        // 4. Generate JWT token
        const {accessToken,refreshToken}=await generateAccessTokenandRefreshToken(user._id);

        // 5. Remove password from response
        const loggedInUser = await User.findById(user._id).select('-password -refreshToken');

        const options={     // these are for that no one from frontend set the cookie
            httpOnly:true,
            secure:true
        }

        // 6. Send token in cookie + response body
        // WHY cookie: more secure than just sending in body
        // httpOnly: JS can't access cookie — prevents XSS attacks
        res.status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)
        .json(
            new ApiResponse(
                200,
                {
                    user:loggedInUser,accessToken,refreshToken
                },
                "user logged in succesfully"
            )
        );

    } catch (error) {
        throw new ApiError(error.statusCode || 500, error.message || 'Server error');
    }
});

const LogoutUser = async (req,res)=>{
   await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset:{
        refreshToken:1
      }
    },
    {
      new:true
    }
   )
   const options={     // these are for that no one from frontend set the cookie
            httpOnly:true,
            secure:true
        }
    return res
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(new ApiResponse(200,{},"User loggedout successfully"))
}

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                user: req.user
            },
            "Current user fetched successfully"
        )
    )
})


export {
  registerUser,
  loginUser,
  LogoutUser,
  getCurrentUser
}
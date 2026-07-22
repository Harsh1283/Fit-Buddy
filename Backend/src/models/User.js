import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true
    },

    age:{
        type:Number,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },

    password:{
        type:String,
        required:true
    },

    city:{
        type:String,
        required:true
    },

    gymName:{
        type:String,
    },
    workoutTime: {
        startTime: String,
        endTime: String,
        days: [String]   
    },

    goal:{
        type:String,
        enum:['lose weight', 'gain muscle', 'maintain'],
        required:true

    },
    weight:{
      type:Number,
      required:true,
      default:70
    },
    height:{
      type:Number,
      default:170

    },
    gender:{
       type: String,  
       enum: ['male', 'female', 'other'], 
       default: 'male' 
    },
     createdAt:{
        type:Date,
        default:Date.now
     }

});

userSchema.methods.generateAccessToken=function () {
  return jwt.sign(
    {
      _id:this._id,
      email:this.email,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn:process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}

// generating refresh token
userSchema.methods.generateRefreshToken=function () {
  return jwt.sign(
    {
      _id:this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn:process.env.REFRESH_TOKEN_EXPIRY
    }
  )
}



let User =  mongoose.model('User',userSchema)

export default User
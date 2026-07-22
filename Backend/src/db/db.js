import mongoose from 'mongoose'

const connectDB = async() =>{
    try {
           const connectionInstance  = await mongoose.connect(process.env.MONGODB_URI,{
                serverSelectionTimeoutMS:5000
            })
            console.log(`Connection establish : ${connectionInstance.connection.host}`);
             
        }
    catch (error) {
            console.log("Mongodb connection error",error);
            process.exit(1)
            
    }
}
export default connectDB;
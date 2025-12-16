import mongoose from "mongoose";
import dotenv from 'dotenv';

dotenv.config();


const connectDb = async()=>{
    const url = process.env.MONGO_URI || "http://localhost:mongodb";
    //console.log(url)
    if(!url){
        throw new Error("MONGO_URI is not defined in environment variables");
    }
    try {
        await mongoose.connect(url,{
            dbName: "ChattingApp"
        })

        console.log("Mongodb connected successfully")
    } catch (error) {
        console.log("failed to connect to mongpdb",error);
        process.exit(1);
    }
    

}

export default connectDb;
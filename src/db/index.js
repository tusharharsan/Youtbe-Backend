
import mongoose from "mongoose";
import {DB_NAME} from "../constants.js";

const connectDB  = async () => {
    console.log(`${process.env.MONGODB_URI}/${DB_NAME}`);
    try{
        const connectionInstance  = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
        console.log("Database connected successfully",`${connectionInstance.connection.host}:${connectionInstance.connection.port}`);
    }catch(ERROR){
        console.log("error",ERROR);
        process.exit(1);
    }
}

export default connectDB;
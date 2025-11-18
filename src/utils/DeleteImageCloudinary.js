import {v2 as cloudinary} from "cloudinary";
import ApiError from "./ApiError";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dofa0kfsc', 
    api_key: process.env.CLOUDINARY_API_KEY || '296274259648783', 
    api_secret: process.env.CLOUDINARY_API_SECRET || 'E5Z9u749LKcBoKtIuuQ-PsVLJhw'
})


const DeleteImageFromCloudinary = async (cloudeFilePath) =>{
    try{
        if(!cloudeFilePath){
            return new ApiError(500 , "please Provide the cloudePath");
        }

        const response = cloudinary.uploader.destroy(cloudeFilePath ,(error , result)=>{
            if(error){
                console.log("error while Deleting the Image from Cloudinary");

            }else{
                console.log("Deleted the Image from Cloudinary Successfully");
                return result;
            }
        })
    }catch (err){
        throw new ApiError(500, "Error while deleting image from Cloudinary")
    }
}

export default DeleteImageFromCloudinary;
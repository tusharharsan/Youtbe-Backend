import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dofa0kfsc', 
    api_key: process.env.CLOUDINARY_API_KEY || '296274259648783', 
    api_secret: process.env.CLOUDINARY_API_SECRET || 'E5Z9u749LKcBoKtIuuQ-PsVLJhw'
});

const uplaodeOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;
        
        // Upload to cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        });
        
        // Delete local file after successful upload
        fs.unlinkSync(localFilePath);  // Fix: Use unlinkSync or add callback
        
        return response;
    } catch (error) {
        // Remove locally saved temp file if upload failed
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);  // Fix: Use unlinkSync
        }
        console.error("Cloudinary upload error:", error);
        return null;
    }
};



export default uplaodeOnCloudinary;
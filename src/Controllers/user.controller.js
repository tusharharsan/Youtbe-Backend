import {asyncHandler} from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import {User} from '../Models/User.model.js';
import uplaodeOnCloudinary from '../utils/Clouadinary.js';
import ApiResponse from '../utils/ApiResponse.js';
import jwt from 'jsonwebtoken';
import DeleteImageFromCloudinary from '../utils/DeleteImageCloudinary.js';
import mongoose from 'mongoose';

const generateAccessAndRefreshToken = async(userId)=>{
    try{
        const user = await User.findById(userId); 
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false});

        return {accessToken , refreshToken};
    }catch(err){
        throw new ApiError(500 , "Error while generating tokens")
    }
}


const registerUser = asyncHandler(async (req ,res)=>{
    //get user details from frontend
    //validation - not empty
    //check if user already exists : username , email
    //check for image , check for avatar
    //upload them to cloudinary,avatar
    // create user object - create entry in db
    //remove password and refresh token from response
    // check for user creation
    // return response 


    const {fullname , email, password , username } = req.body
    
    if([fullname , email , username , password].some((field)=>(
        field?.trim() ===""
    ))){
        throw new ApiError(400 , "All fields are required")
    }

    const existedUser  = await User.findOne({
        $or:[{username} ,{email}]
    })

    if(existedUser){
        throw new ApiError(409 , "User with given username or email already exists")
    }
    console.log("Files received:", req.files);
    const avatarLocalPath = req.files?.avatar[0]?.path
    // const coverImageLocalPath = req.files?.coverImage[0]?.path

    let coverImageLocalPath;
    if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }else{
        coverImageLocalPath = null;
    }
        

    if(!avatarLocalPath){
        throw new ApiError (400 , "Avatar is required")
    }
    
    const response = await uplaodeOnCloudinary(avatarLocalPath)
    const cover = await uplaodeOnCloudinary(coverImageLocalPath)

    if(!response){
        throw new ApiError(500 , "Error while uploading avatar image")
    }

    const user = await User.create({
        fullname,
        avatar: response.url,
        coverImage : cover?.url || "",
        email,
        username:username.toLowerCase(),
        password,
        
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if(!createdUser){
        throw new ApiError(500 , "Unable to create user , please try again later")
    }

    return res.status(201).json(new ApiResponse(201, createdUser, "User created successfully"))
})


const loginUser = asyncHandler(async (req , res)=>{
    // get the user credentials from frontend
    // get username and password or refreshtoken and validate them 
    // generate access token and refresh token
    // send cookies
    
    const {email ,username , password} = req.body;

    if(!username && !email){
        throw new ApiError(400 , "Username or email is required to login")
    }

    const user = await User.findOne({
        $or: [{username} , {email}]
    })

    if(!user){
        throw new ApiError(404 , "User not found")
    }
    

    const ispasswordvalid = await user.isPasswordCorrect(password)

    if(!ispasswordvalid){
        throw new ApiError(404 , "Password not Valid");
    }

    const {accessToken , refreshToken} = await generateAccessAndRefreshToken(user._id)

    const loggenInUser = await User.findById(user._id).
    select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure:true,
    }

    return res.status(200)
    .cookie("accessToken" , accessToken , options)
    .cookie("refreshToken" , refreshToken , options)
    .json(
        new ApiResponse(200, {
            user : loggenInUser,
            accessToken,
            refreshToken
        } , "User logged in successfully")
    )
})

const logoutUser = asyncHandler (async(req , res)=>{
    User.findByIdAndUpdate(
        req.user._id,
        {
            $set : {
                refreshToken:undefined
            }
        },
        {
            new : true
        }
    )

    const options = {
        httpOnly:true,
        secure:true
    }
    return res.status(200)
    .clearCookie("accessToken" , options)
    .clearCookie("refreshToken" , options)
    .json(
        new ApiResponse(200, null , "User logged out successfully")
    )
})

const refreshAccessToken = asyncHandler(async(req , res)=>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;
    if(!incomingRefreshToken){
        throw new ApiError(401 , "Refresh token is required")
    }

    try {
        const decodedtoken = jwt.verify(incomingRefreshToken , process.env.REFRESH_TOKEN_SECRET );
        const user = await User.findById(decodedtoken?._id).select("-password -refreshToken");
    
        if(!user){
            throw new ApiError(401 , "Invalid refresh token")
        }
    
        if(incomingRefreshToken !== user.refreshToken){
            throw new ApiError(401 , "Refresh token mismatch , login again")
        }
    
        const options = {
            httpOnly:true,
            secure:true
        }
    
        const {accessToken , refreshToken} = await generateAccessAndRefreshToken(user._id)
    
        return res.status(200)
        .cookie("accessToken" , accessToken , options)
        .cookie("refreshToken" , refreshToken , options)
        .json(
            new ApiResponse(200, {
                user,
                accessToken,
                refreshToken
            } , "Access token refreshed successfully")
        )
    } catch (error) {
        throw new ApiError(401 ,  error.message || "Invalid refresh token")
    }

})

const chaangeCurrentPassword = asyncHandler (async (req , res) =>{
    const {oldPassword , newPassword  , confirmPassword} = req.body;

    if(newPassword !== confirmPassword){
        throw new ApiError(400 , "New password and confirm password do not match")
    }
    const user = await User.findById(req.user._id);

    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

    if(!isPasswordCorrect){
        throw new  ApiError(400 , "Old password is incorrect")
    }

    user.password = newPassword;
    await user.save({validateBeforeSave: false});

    return res.status(200)
    .json(new ApiResponse(200, null , "Password changed successfully"))

})


const getCurrentUser = asyncHandler (async (req , res) =>{
    return res.status(200)
    .json(new ApiResponse(200, req.user , "Current user fetched successfully"))
})


const updateAccountDetails = asyncHandler (async (req , res) =>{
    const {fullname , email} = req.body;

    if(!fullname || !email){
        throw new ApiError(400 , "Fullname and email are required")
    }

    const user = User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullname,
                email
            }
        },
        {new : true}
    ).select("-password -refreshToken");

    return res.status(200)
    .json(new ApiResponse(200, user , "User details updated successfully"))
})

const updateUserAvatar = asyncHandler (async (req , res) =>{
    const avatarLocalPath = req.file?.path

    if(!avatarLocalPath){
        throw new ApiError (400 , "Avatar is required")
    }

    const response = await uplaodeOnCloudinary(avatarLocalPath);

    if(!response.url){
        throw new ApiError(500 , "Error while uploading avatar image")
    }

    const User = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar : response.url
            }
        },
        {new : true}
    ).select("-password -refreshToken");

    const DeleteRes = DeleteImageFromCloudinary(avatarLocalPath);

    console.log(DeleteRes);

    return res.status(200)
    .json(new ApiResponse(200, User , "User avatar updated successfully"))


})

const updateUserCoverImage = asyncHandler (async (req , res) =>{
    const coverImageLocalPath = req.file?.path

    if(!coverImageLocalPath){
        throw new ApiError (400 , "Cover image is required")
    }

    const response = await uplaodeOnCloudinary(coverImageLocalPath);
    if(!response.url){
        throw new ApiError(500 , "Error while uploading cover image")
    }
    const User = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                coverImage : response.url
            }
        },
        {new : true}
    ).select("-password -refreshToken");


    const DeleteRes = DeleteImageFromCloudinary(coverImageLocalPath);

    console.log(DeleteRes);

    return res.status(200)
    .json(new ApiResponse(200, User , "User cover image updated successfully"))



})

const getUserChannelProfile = asyncHandler (async (req , res) =>{
    const {username} = req.params;
    if(!username?.trim()){
        throw new ApiError(400 , "Username is missing")
    }

    const Channel = await User.aggregate([
        {
            $match: {username : username?.toLowerCase()}
        },
        {
            $lookup:{
                from : "subscriptions",
                localField : "_id",
                foreignField : "channel",
                as : "subscribers"
            }
        },
        {
            $lookup:{
                from : "subscriptions",
                localField : "_id",
                foreignField : "subscriber",
                as : "subscribedTo"
            }
        },
        {
            $addFields:{
                subscribersCount: {
                    $size : "$subscribers"
                },
                subscribedToCount:{
                    $size : "$subscribedTo"
                },
                isSubscribed :{
                    $cond:{
                        if:{
                            $in: [req.user?._id  , "$subscribers.subscriber"]
                        },
                        then:true,
                        else:false
                    }
                }
            }
        },
        {
            $project:{
                fullname:1,
                username:1,
                subscribersCount:1,
                subscribedToCount:1,
                isSubscribed:1,
                avatar:1,
                coverImage:1,
                email:1,
            }
        }
    ])

    console.log(Channel);
    
    if(!Channel?.length){
        throw new ApiError(404 , "Channel not found")
    }

    return res.status(200)
    .json(new ApiResponse(200, Channel[0] , "User channel profile fetched successfully"))
})


const getWatchHistory = asyncHandler(async(req , res)=>{
    const user = await  User.aggregate([
        {
            $match:{
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField: "watchHistory",
                foreignField:"_id",
                as:"watchHistory",
                pipeline:[
                    {
                        $lookup:{
                            from:"users",
                            localField:"owner",
                            foreignField:"_id",
                            as:"owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1,
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{
                            owner:{
                                $first:"$owner"
                            }
                        }
                    }
                ]
            }
        }
    ])

    console.log(user);

    return res.status(200)
    .json(
        new  ApiResponse(200, user[0].watchHistory , "User watch history fetched successfully")
    )


})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    chaangeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
}
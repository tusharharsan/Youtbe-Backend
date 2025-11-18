import { Router } from "express";
import { chaangeCurrentPassword, getCurrentUser, getUserChannelProfile, getWatchHistory, loginUser, logoutUser, refreshAccessToken, registerUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage } from "../Controllers/user.controller.js";
import {upload} from "../middlewares/Multer.middle.js";
import { verifyJwt } from "../middlewares/Auth.middle.js";
import { verify } from "jsonwebtoken";
const router = Router();

router.route("/register").post(
    upload.fields([
        {name:'avatar' , maxCount:1},
        {name:'coverImage' , maxCount:1}
    ]),
    registerUser
)

router.route("/login").post(
    loginUser
)

//secured Routes
router.route("/logout").post(
    verifyJwt,
    logoutUser
)

router.route("/refresh-token").post(
    refreshAccessToken 
)

router.route("/change-password").post(
    verifyJwt,
    chaangeCurrentPassword
)

router.route("/current-user").get(
    verifyJwt,
    getCurrentUser
)

router.route("/update-account").patch(
    verifyJwt,
    updateAccountDetails
)

router.route("/avatar").patch(
    verifyJwt,
    upload.single("avatar"),
    updateUserAvatar
)

router.route("/conver-image").patch(
    verifyJwt,
    upload.single("coverImage"),
    updateUserCoverImage
)

router.route("/c/:username").get(
    verifyJwt,
    getUserChannelProfile
)

router.route("/hisotry").get(
    verifyJwt,
    getWatchHistory
)


export default router;
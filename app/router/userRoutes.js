const express = require("express");
const router = express.Router();




const upload = require("../middleware/uploadMiddleware");


const authMiddleware = require("../middleware/authMiddleware");
const UserController = require("../controller/UserController");





router.post("/signup", upload.single("profilePic"),UserController.signup);
router.get("/verify/:id", UserController.verifyEmail);
router.post("/login", UserController.login);
router.get("/profile", authMiddleware, UserController.getProfile);
router.post("/update", authMiddleware, upload.single("profilePic"), UserController.updateProfile);








module.exports = router;

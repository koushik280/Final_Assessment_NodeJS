const User = require('../model/User');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const jwt = require("jsonwebtoken");
const transporter = require('../config/mailer');
class UserController {

    async signup(req, res) {
        let profilePic;

        try {
            let { name, email, password } = req.body;

            
            if (req.file) {
                profilePic = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
            }

            // Required field check
            if (!name || !email || !password) {
                if (profilePic) fs.unlinkSync(path.join(__dirname, "../../uploads", profilePic));
                return res.status(400).json({ message: "All fields are required" });
            }

            // Duplicate email check
            const exist = await User.findOne({ email });
            if (exist) {
                if (profilePic) fs.unlinkSync(path.join(__dirname, "../../uploads", profilePic));
                return res.status(400).json({ message: "Email already exists" });
            }

            // Password hash
            const passwordHash = await bcrypt.hash(password, 10);

          
            const user = new User({
                name,
                email,
                password: passwordHash,
                profilePic
            });

            const result = await user.save();

            // ✅ Email send after successful signup
            const verificationLink = `http://localhost:3001/api/user/verify/${result._id}`;

            const mailOptions = {
                from: "your.email@gmail.com", // nodemailer config 
                to: result.email,
                subject: "Email Verification",
                html: `<p>Hello ${result.name},</p>
             <p>Click below to verify your email:</p>
             <a href="${verificationLink}">Verify Email</a>`
            };

            transporter.sendMail(mailOptions, (err, info) => {
                if (err) console.error("Email error:", err);
                else console.log("Email sent:", info.response);
            });

            // Response
            res.status(201).json({
                message: "User created successfully. Please check your email to verify.",
                user: {
                    id: result._id,
                    name: result.name,
                    email: result.email,
                    profilePic: result.profilePic
                }
            });
        } catch (err) {
            if (profilePic) fs.unlinkSync(path.join(__dirname, "../../uploads", profilePic));
            console.error(err);
            res.status(500).json({ message: "Internal server error" });
        }
    };
    async verifyEmail(req, res) {
        try {
            const userId = req.params.id;

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).send("User not found.");
            }

            if (user.isVerified) {
                return res.send("Email already verified.");
            }

            user.isVerified = true;
            await user.save();

            res.send("Email verified successfully!");
        } catch (err) {
            console.error(err);
            res.status(500).send("Email verification failed.");
        }
    };
    async login(req, res) {
        try {
            const { email, password } = req.body;

            // Email validation
            if (!email || !password) {
                return res.status(400).json({ message: "Email and password are required" });
            }

            // User find
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(400).json({ message: "Invalid email or password" });
            }

            // Check email verified
            if (!user.isVerified) {
                return res.status(403).json({ message: "Please verify your email first" });
            }

            // Password check
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({ message: "Invalid email or password" });
            }

            // JWT generate
            const token = jwt.sign(
                { id: user._id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: "7d" } // 7 দিন পর্যন্ত valid
            );

            res.status(200).json({
                message: "Login successful",
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    profilePic: user.profilePic,
                    
                }
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Internal server error" });
        }
    };
    async getProfile(req, res) {
        try {
            
            const user = await User.findById(req.userId).select("-password"); // password exclude
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            res.status(200).json({
                message: "User profile fetched successfully",
                user
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Internal server error" });
        }
    };
    async updateProfile(req, res) {
        try {
           
            const user = await User.findById(req.userId).select("-password");
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            
            const { name, email } = req.body;
            if (name) user.name = name;
            if (email) user.email = email;

            
            if (req.file) {
                
                if (user.profilePic && user.profilePic !== "default.png") {
                    const oldPicPath = path.join(__dirname, "../../uploads", user.profilePic);
                    if (fs.existsSync(oldPicPath)) fs.unlinkSync(oldPicPath);
                }
                user.profilePic = req.file.filename;
            }

            await user.save();

            res.status(200).json({
                message: "User profile updated successfully",
                user
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Internal server error" });
        }
    };
}

module.exports = new UserController();
const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {UserModel} = require("../model/UserModel");
require('dotenv').config({path: require("path").join(__dirname, "../.env")});

const JWT_SECRET = process.env.JWT_SECRET;
if(!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
}
function singToken(userId) {
    return jwt.sing({userId}, JWT_SECRET, {expiresIn: "1d"});
}

// Signup route
router.post("/signup", async(req, res) => {
    try{
        const {email, password} = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase(): "";
        if(!normalizedEmail || typeof password !== "string" || password.length < 8) {
            return res.status(400).json({message: "Valid email and password (min 8 chars) required"});
        }
        const existingUser = await UserModel.findOne({email: normalizedEmail});
        if(existingUser) {
            return res.status(400).json({message: "User already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new UserModel({email, password: hashedPassword});
        await newUser.save();
        res.status(201).json({message: "User registered successfully"});
    } catch (error) {
        console.error("Singup Error:", error);
        res.status(500).json({message: "Server error", error: error.message});
    }
});

//Login route
router.post("/login", async(req, res) => {
    try{
        const {email, password} = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase(): "";
        if(!normalizedEmail || typeof password !== "string" || password.length < 8) {
            return res.status(400).json({message: "Valid email and password (min 8 chars) required"});
        }
        const user = await UserModel.findOne({email: normalizedEmail});
        if(!user){
            return res.status(401).json({message: "invalid email or password"});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(400).json({message: "Invalid email or password"});
        }

        const token = jwt.sign({id: user._id, email: user.email}, JWT_SECRET,{
            expiresIn: "1h"
        });

        res.status(200).json({message: "Logged in successfully", token});
    } catch (error){
        console.error("Login Error:", error);
        res.status(500).json({message: "Server error", error: error.message });
    }
});

module.exports = router;
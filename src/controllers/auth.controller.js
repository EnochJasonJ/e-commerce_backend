const jwt = require("jsonwebtoken")
const prisma = require("../config/prisma.js")
const bcrypt = require("bcrypt")
const returnUserData = require("../utils/helper/userData.js")

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const JWT_SECRET_EXPIRES_IN = process.env.JWT_SECRET_EXPIRES_IN;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Bad Request!",
                reason: "⚠️ Invalid Credentials"
            })
        }
        const existingUser = await prisma.user.findUnique({
            where: {
                email: email
            }
        });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "❌ User registration failed!! Try again later!",
                reason: "⚠️ User already Exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                name: name,
                email: email,
                password: hashedPassword,
                role: "CUSTOMER",
                cart: {
                    create: {}
                }
            },
            include: {
                cart: true
            }
        })
        const accessToken = jwt.sign({
            userId: newUser.id,
            role: newUser.role
        },
            JWT_SECRET,
            {
                expiresIn: JWT_SECRET_EXPIRES_IN
            }
        );
        res.status(201).json({
            success: true,
            message: "✅ User registered successfully!",
            data: {
                accessToken: accessToken,
                user: returnUserData(newUser)
            }

        })
    } catch (error) {
        res.status(500).json({
            success: false,
            status: "500",
            message: "❌ User registration failed!! Try again later!",
            reason: error.message
        })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({
            where: {
                email: email
            }
        })
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "⚠️ Invalid Credentials"
            })
        }
        const decryptedPassword = await bcrypt.compare(password, user.password);
        if (!decryptedPassword) {
            return res.status(401).json({
                success: false,
                message: "⚠️ Invalid Credentials"
            })
        }
        const accessToken = jwt.sign({
            userId: user.id,
            role: user.role
        },
            JWT_SECRET,
            {
                expiresIn: JWT_SECRET_EXPIRES_IN
            }
        );
        const refreshToken = jwt.sign({
            userId: user.id,
            role: user.role
        },
            JWT_REFRESH_SECRET,
            {
                expiresIn: JWT_EXPIRES_IN
            }
        )
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "none",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success: true,
            message: `✅ Login Successful for user ${user.name}`,
            data: {
                accessToken,
                user: returnUserData(user)
            }
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "❌ Login Failed!!!"
        })
    }
}

const logout = async (req, res) => {
    try {
        res.clearCookie("refreshToken");
        res.status(200).json({
            success: true,
            message: "✅ User logged out successfully!!!"
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "❌ User logout failed!!!"
        })
    }
}

const exposeMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: req.user.email
            }
        })
        res.status(200).json(returnUserData(user))
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "❌ Internal Server Error!"
        })
    }
}

module.exports = { register, login, logout, exposeMe }
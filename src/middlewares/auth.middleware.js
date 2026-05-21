const jwt = require("jsonwebtoken")
const prisma = require("../config/prisma.js")

const authMiddleware = async (req, res,next) => {
    try {
        let token;
        const JWT_SECRET = process.env.JWT_SECRET;
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "You're not authorized!",
                reason: "No Token provided!"
            })
        }
        const decodedUser = jwt.verify(token, JWT_SECRET);
        const user = await prisma.user.findUnique({
            where: {
                id: decodedUser.userId
            }
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "You're not authorized!",
                reason: "Invalid Token provided!"
            })
        }
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "You're not authorized!",
            reason: "No Token provided!"
        })
    }
}

module.exports = authMiddleware
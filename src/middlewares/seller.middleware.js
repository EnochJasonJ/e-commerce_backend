

const checkSellerPermission = (role) => {
    return async (req,res,next) => {
        try {
            const user = req.user;
            const userRole = user.role;
            if(userRole !== role) return res.status(403).json({
                success: false,
                message: "You don't have access to this feature",
                reason: "You need to be a seller!"
            })
            next();
        } catch (error) {
            next(error);
        }
    }
}


module.exports = checkSellerPermission;
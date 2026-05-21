const { addItemToCart, fetchCartItems, updateCartItems } = require("../controllers/cart.controller.js")
const authMiddleware = require("../middlewares/auth.middleware.js")
const express = require("express");
const router = express.Router();


router.post("/add", authMiddleware, addItemToCart);
router.get("/list", authMiddleware, fetchCartItems);
router.patch("/update/:id",authMiddleware, updateCartItems);


module.exports = router




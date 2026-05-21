const cart = require("../services/cart.service.js");


const addItemToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        const userId = req.user.id;
        const payload = {
            userId: userId,
            productId: productId,
            quantity: quantity
        }
        const addedItem = await cart.addToCart(payload);
        res.status(201).json({
            success: true,
            message: "Item added to cart",
            data: addedItem
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add the item to the cart!",
            reason: error.message
        })
    }
}

const fetchCartItems = async (req, res) => {
    try {
        const userId = req.user.id;
        const payload = {
            userId: userId,
            ...req.query
        }
        const data = await cart.fetchCart(payload);
        res.status(200).json({
            success: true,
            message: "Fetched cart items successfully!",
            data: data
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            success: false,
            message: "Failed to fetch cart Items",
            reason: error.message
        })
    }
}

const updateCartItems = async (req, res) => {
    try {
        const userId = req.user.id;
        const cartItemId = Number(req.params.id)
        const option = req.query.option;
        const payload = {
            userId: userId,
            cartItemId: cartItemId,
            option: option
        }
        const updatedResponse = await cart.updateCartItems(payload);
        res.status(200).json({
            success: true,
            message: "Cart Item updated successfully!",
            data: updatedResponse
        })
    } catch (error) {
        console.error(error)
        res.status(error.statusCode).json({
            success: false,
            message: "Failed to update the cart item!",
            reason: error.message
        })
    }
}

module.exports = { addItemToCart, fetchCartItems, updateCartItems }
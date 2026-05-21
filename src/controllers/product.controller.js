const product = require("../services/product.service.js");
const prisma = require("../config/prisma.js")

const createProduct = async (req,res)=>{
    try {
        const productCreated = await product.addProduct(req.body);
        res.status(201).json({
            success: true,
            message: "✅ Product Created Successfully!",
            data: productCreated
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "❌Product Creation Failed!!!",
            reason: error.message
        })
    }

}

const sellProduct = async (req,res) => {
    try {
        const productId = parseInt(req.params.id,10);
        const productSold = await product.sellProduct(req.body,productId);
        res.status(200).json({
            success: true,
            message: "✅ Product sold successfully!",
            data: productSold
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "❌ Product Selling Failed!!!",
            reason: error.message
        })
    }
}

const fetchProducts = async(req,res) => {
    try {
        const payload = req.query;
        const fetchedProducts = await product.fetchAllProducts(payload);
        console.log(fetchedProducts)
        res.status(200).json({
            success: true,
            message: "✅ Products fetched successfully!",
            data: fetchedProducts
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "❌ Unable to fetch products at this time! Try again later!",
            reason: error.message
        })
    }
}

const fetchAProduct = async(req,res) => {
    try {
        const productId = req.params.id;
        console.log(`Product Id: ${productId}`)
        const fetchedProduct = await product.fetchProduct(productId);
        res.status(200).json({
            success: true,
            message: "✅ Product fetched successfully!",
            data: fetchedProduct
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "❌ Failed to fetch a product! Try again later!",
            reason: error.message
        })
    }
}


module.exports = {createProduct, sellProduct, fetchProducts, fetchAProduct}
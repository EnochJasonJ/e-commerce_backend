const express = require("express");
const {createProduct, sellProduct,fetchProducts, fetchAProduct} = require("../controllers/product.controller.js")
const authMiddleware = require("../middlewares/auth.middleware.js")
const sellerMiddleware = require("../middlewares/seller.middleware.js")


const router = express.Router()

router.post("/products",authMiddleware,sellerMiddleware("SELLER"),createProduct);
router.post("/products/:id/sell",authMiddleware,sellerMiddleware("SELLER"),sellProduct);
router.get("/products",fetchProducts)
router.get("/products/:id",fetchAProduct)



module.exports = router;
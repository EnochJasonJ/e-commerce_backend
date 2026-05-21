const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser")
const authRoute = require("./routes/auth.routes.js")
const productRoutes = require("./routes/product.routes.js")
const cartRoutes = require("./routes/cart.routes.js")

const app = express()
app.use(express.json())
app.use(cors())
app.use(cookieParser());
app.use("/api/auth",authRoute)
app.use("/api/products",productRoutes);
app.use("/api/cart",cartRoutes)
app.get("/", (req,res)=>{
    res.json({
        success: true,
        message: "E-commerce API is running ✅"
    })
})

module.exports = app;
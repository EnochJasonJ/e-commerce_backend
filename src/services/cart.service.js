const prisma = require("../config/prisma.js");
const paginate = require("../utils/helper/pagination.js")


const addToCart = async (payload) => {
    const { userId, productId, quantity } = payload;

    if (!userId || !productId || !quantity) {
        const error = new Error("Invalid Payload!");
        throw error;
    }

    const cart = await prisma.cart.findUnique({
        where: {
            userId: userId
        },
        select: {
            id: true
        }
    })
    const cartId = cart?.id;
    const productsExists = await prisma.cartItem.findUnique({
        where: {
            cartId_productId: {
                cartId: cartId,
                productId: productId
            }
        }
    })

    return prisma.$transaction(async (tx) => {
        if (productsExists) {
            const updateProduct = await tx.cartItem.update({
                where: {
                    cartId_productId: {
                        cartId: cartId,
                        productId: productId
                    }
                },
                data: {
                    quantity: {
                        increment: quantity
                    }
                }
            })
            return updateProduct
        }
        else {
            const newProduct = await tx.cartItem.create({
                data: {
                    cartId,
                    productId,
                    quantity
                }
            })


            return newProduct;
        }
    })

}

const fetchCart = async (payload) => {
    const userId = payload.userId
    if (!userId) {
        const error = new Error("Login to view your cart!");
        throw error;
    }
    let cart = await prisma.cart.findUnique({
        where: {
            userId: userId
        },
        select: {
            id: true
        }
    })
    if (!cart) {
        const error = new Error("Cart not found!");
        error.statusCode = 404;
        throw error;
    }
    const cartId = cart.id;
    console.log("\n\nRecieved Payload\n\n")
    console.log(payload)
    console.log(`User ID: ${userId}`)
    let result = await paginate.paginate(
        prisma.cartItem,
        payload,
        {
            where: {
                cartId
            },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        price: true,
                        stock: true,
                        ratings: true
                    }
                }
            }
        }

    )
    const subTotal = result.data.reduce((sum, item) =>
        sum + Number(item.product.price) * item.quantity
        , 0)
    // result.data.map(item => console.log(item))
    result.data = result.data.map(item => ({
        ...item,
        subtotal: Number(item.product.price) * Number(item.quantity),
    }))
    result = {
        items: result.data,
        pagination: result.pagination,
        summary: {
            totalItems: result.data.length,
            totalPrice: subTotal
        }
    }
    return result
}

const updateCartItems = async (payload) => {
    const {userId,  cartItemId, option = "inc" } = payload;
    if (!cartItemId) {
        const error = new Error("Invalid cartItemID!");
        error.statusCode = 400;
        error.reason = "Bad request"
        throw error;
    }
    const cartItemExists = await prisma.cartItem.findUnique({
        where: {
            id: cartItemId
        },
        include: {
            cart: {
                select: {
                    userId: true
                }
            }
        }
    })
    if (!cartItemExists) {
        const error = new Error("Cart Item not found!")
        error.statusCode = 404;
        throw error;
    }
    if(cartItemExists.cart.userId !== userId){
        const error = new Error("Unauthorized Access!");
        error.statusCode = 403;
        throw error;
    }
    const validOptionList = [
        "inc",
        "dec"
    ]
    if (!validOptionList.includes(option)) {
        const error = new Error("Invalid option!");
        error.statusCode = 400;
        error.reason = "Bad Request";
        throw error;
    }
    if (option === "dec" && cartItemExists.quantity <= 1) {
        const error = new Error("Quantity cannot be less than 1");
        error.statusCode = 400;
        throw error;
    }
    const operation = option === "inc" ? "increment" : "decrement"
    return await prisma.cartItem.update({
        where: {
            id: cartItemId
        },
        data: {
            quantity: {
                [operation]: 1
            }
        }
    })


}


module.exports = { addToCart, fetchCart, updateCartItems }
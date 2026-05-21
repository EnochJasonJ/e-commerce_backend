const prisma = require("../config/prisma.js")
const paginate = require("../utils/helper/pagination.js")


const addProduct = async (product) => {

    const { name, description, price, stock, categoryId, } = product;
    if (!name || !description || !price || !stock || !categoryId) {
        const error = new Error("Invalid Payload!!!")
        throw error;
    }
    const categoryExists = await prisma.category.findUnique({
        where: {
            id: categoryId
        },
        select: {
            id: true
        }
    })
    if (!categoryExists.id) {
        return res.status(404).json({
            success: false,
            message: "Category doesn't exist!!!"
        })
    }

    return prisma.$transaction(async (tx) => {
        const newProduct = await tx.product.create({
            data: {
                name,
                description,
                price,
                stock,
                categoryId
            }
        });
        return newProduct;
    })
}

const sellProduct = async (product, productId) => {
    const { quantity } = product;
    const id = productId;
    if (!id || !quantity) {
        const error = new Error("Invalid Payload!!!")
        throw error;
    }
    const productDetails = await prisma.product.findUnique({
        where: {
            id: id
        },
        select: {
            id: true,
            stock: true
        }
    })
    const productExists = productDetails.id
    const productStock = productDetails.stock

    if (!productExists) {
        const error = new Error("Product doesn't exist!");
        throw error;
    }
    console.log(`Stock: ${productStock.stock}`)
    return prisma.$transaction(async (tx) => {
        const sellingProduct = await tx.product.update({
            where: {
                id: id,
                stock: {
                    gte: quantity
                }
            },
            data: {
                stock: {
                    decrement: quantity
                }
            }
        })
        console.log(`New stock: ${sellingProduct.stock}`)
        return sellingProduct
    })
}

const fetchAllProducts = async (payload) => {
    let {search = '', categoryId, minPrice, maxPrice, sortBy = '', order = 'asc' } = payload;
    categoryId = categoryId ? Number(categoryId) : undefined
    minPrice = minPrice ? Number(minPrice) : undefined
    maxPrice = maxPrice ? Number(maxPrice) : undefined
    order = order === "desc" ? "desc" : "asc"

    const where = {}
    const orderBy = {}

    const sortByFields = [
        "price",
        "createdAt",
        "ratings",
        "stock",
        "name"
    ]

    if(!sortByFields.includes(sortBy)){
        sortBy = "name"
    }

    if (search) {
        where.name = {
            contains: search,
            mode: "insensitive"
        };
    }

    if(sortBy){
        orderBy[sortBy] = order
    }

    if (categoryId !== undefined && !isNaN(categoryId)) {
        where.categoryId = categoryId
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined && !isNaN(minPrice)) {
            where.price.gte = minPrice
        }
        if (maxPrice !== undefined && !isNaN(maxPrice)) {
            where.price.lte = maxPrice
        }
    }

    return await paginate.paginate(
        prisma.product,
        payload,
        {
            where,
            orderBy,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        }
    )
}

const fetchProduct = async (productId) => {
    const id = Number(productId)
    const product = await prisma.product.findUnique({
        where: {
            id: id
        },
        include: {
            category: true,
            reviews: true
        }
    });
    if (!product) {
        const error = new Error("❌ Product doesn't exist");
        error.statusCode = 404;
        throw error;
    }
    return product;
}

module.exports = { addProduct, sellProduct, fetchAllProducts, fetchProduct }
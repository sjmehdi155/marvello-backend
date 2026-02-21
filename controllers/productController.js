import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                reviews: true // Bring in related reviews if needed
            }
        });

        // Map IDs to `_id` for frontend backward compatibility
        const formattedProducts = products.map(p => ({
            ...p,
            _id: p.id
        }));

        res.json(formattedProducts);
    } catch (error) {
        next(error);
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
            include: {
                reviews: true,
                user: {
                    select: { firstName: true, lastName: true }
                }
            }
        });

        if (product) {
            res.json({ ...product, _id: product.id });
        } else {
            res.status(404);
            throw new Error("Product not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
    try {
        const product = await prisma.product.create({
            data: {
                name: "Sample name",
                price: 0,
                user: { connect: { id: req.user.id } },
                image: "/images/sample.jpg",
                brand: "Sample brand",
                category: "Sample category",
                countInStock: 0,
                numReviews: 0,
                description: "Sample description",
            },
        });

        res.status(201).json({ ...product, _id: product.id });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
    try {
        const { name, price, description, image, brand, category, countInStock } = req.body;

        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
        });

        if (product) {
            const updatedProduct = await prisma.product.update({
                where: { id: req.params.id },
                data: {
                    name: name || product.name,
                    price: price !== undefined ? price : product.price,
                    description: description || product.description,
                    image: image || product.image,
                    brand: brand || product.brand,
                    category: category || product.category,
                    countInStock: countInStock !== undefined ? countInStock : product.countInStock,
                },
            });
            res.json({ ...updatedProduct, _id: updatedProduct.id });
        } else {
            res.status(404);
            throw new Error("Product not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
        });

        if (product) {
            await prisma.product.delete({
                where: { id: req.params.id },
            });
            res.json({ message: "Product removed" });
        } else {
            res.status(404);
            throw new Error("Product not found");
        }
    } catch (error) {
        next(error);
    }
};

export { getProducts, getProductById, createProduct, updateProduct, deleteProduct };

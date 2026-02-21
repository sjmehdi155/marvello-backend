import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res, next) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            paymentResult, // New field for Stripe result
        } = req.body;

        if (orderItems && orderItems.length === 0) {
            res.status(400);
            throw new Error("No order items");
        } else {
            // Prisma Nested Writes & Transaction handling
            const order = await prisma.order.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    paymentMethod,
                    shippingAddress: shippingAddress.address,
                    shippingCity: shippingAddress.city,
                    shippingPostal: shippingAddress.postalCode,
                    shippingCountry: shippingAddress.country,
                    taxPrice,
                    shippingPrice,
                    totalPrice,
                    paymentId: paymentResult?.id,
                    paymentStatus: paymentResult?.status,
                    paymentEmail: paymentResult?.email,
                    isPaid: paymentResult?.status === 'succeeded',
                    paidAt: paymentResult?.status === 'succeeded' ? new Date() : null,
                    orderItems: {
                        create: orderItems.map((item) => ({
                            name: item.name,
                            qty: item.qty,
                            image: item.image,
                            price: item.price,
                            product: { connect: { id: item.product } }
                        }))
                    }
                },
                include: {
                    orderItems: true
                }
            });

            res.status(201).json({ ...order, _id: order.id });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
    try {
        const order = await prisma.order.findUnique({
            where: { id: req.params.id },
            include: {
                user: {
                    select: { firstName: true, lastName: true, email: true }
                },
                orderItems: true
            }
        });

        if (order) {
            res.json({ ...order, _id: order.id });
        } else {
            res.status(404);
            throw new Error("Order not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await prisma.order.findMany({
            where: { userId: req.user.id },
            include: { orderItems: true },
            orderBy: { createdAt: 'desc' }
        });

        const formatted = orders.map(o => ({ ...o, _id: o.id }));
        res.json(formatted);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
    try {
        const orders = await prisma.order.findMany({
            include: {
                user: {
                    select: { id: true, firstName: true, lastName: true }
                },
                orderItems: true
            },
            orderBy: { createdAt: 'desc' }
        });

        const formatted = orders.map(o => ({ ...o, _id: o.id }));
        res.json(formatted);
    } catch (error) {
        next(error);
    }
};

export { addOrderItems, getOrderById, getMyOrders, getOrders };

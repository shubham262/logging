import db from "../models/index.js";
const { Order, Product } = db;
export const createOrder = async (req, res) => {
	try {
		const { userId, productId, quantity } = req.body;

		const product = await Product.findById(productId);

		if (!product) {
			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		if (product.stock < quantity) {
			return res.status(400).json({
				success: false,
				message: "Insufficient stock",
			});
		}

		product.stock -= quantity;

		await product.save();

		const order = await Order.create({
			userId,
			productId,
			quantity,
			totalAmount: product.price * quantity,
			status: "PAYMENT_PENDING",
		});

		return res.status(201).json({
			success: true,
			data: order,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getAllOrders = async (req, res) => {
	try {
		const orders = await Order.find().populate("userId").populate("productId");

		return res.status(200).json({
			success: true,
			count: orders.length,
			data: orders,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getOrderById = async (req, res) => {
	try {
		const { orderId } = req.params;

		const order = await Order.findById(orderId)
			.populate("userId")
			.populate("productId");

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		return res.status(200).json({
			success: true,
			data: order,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const cancelOrder = async (req, res) => {
	try {
		const { orderId } = req.params;

		const order = await Order.findById(orderId);

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		if (order.status === "CANCELLED") {
			return res.status(400).json({
				success: false,
				message: "Order already cancelled",
			});
		}

		const product = await Product.findById(order.productId);

		if (product) {
			product.stock += order.quantity;

			await product.save();
		}

		order.status = "CANCELLED";

		await order.save();

		return res.status(200).json({
			success: true,
			message: "Order cancelled successfully",
			data: order,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

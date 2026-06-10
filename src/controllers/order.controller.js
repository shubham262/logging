// import logger from "../config/winston.js";
import logger from "../config/pino.js";
import db from "../models/index.js";
const { Order, Product } = db;
export const createOrder = async (req, res) => {
	try {
		const { userId, productId, quantity } = req.body;
		logger.info("Order creation requested", {
			controller: "orderController",
			action: "createOrder",
			userId,
			productId,
			quantity,
		});
		const product = await Product.findById(productId);

		if (!product) {
			logger.warn("Order creation failed - product not found", {
				controller: "orderController",
				action: "createOrder",
				productId,
				userId,
			});
			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		if (product.stock < quantity) {
			logger.warn("Order creation failed - insufficient stock", {
				controller: "orderController",
				action: "createOrder",
				productId,
				userId,
				requestedQuantity: quantity,
				availableStock: product.stock,
			});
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
		logger.info("Product stock updated", {
			controller: "orderController",
			action: "createOrder",
			productId,
			previousStock: product.stock + quantity,
			currentStock: product.stock,
			quantityDeducted: quantity,
		});

		logger.info("Order created successfully", {
			controller: "orderController",
			action: "createOrder",
			orderId: order._id,
			userId,
			productId,
			quantity,
			totalAmount: order.totalAmount,
			status: order.status,
		});

		return res.status(201).json({
			success: true,
			data: order,
		});
	} catch (error) {
		logger.error("Order creation failed", {
			controller: "orderController",
			action: "createOrder",
			userId: req.body.userId,
			productId: req.body.productId,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getAllOrders = async (req, res) => {
	try {
		logger.info("Fetching all orders", {
			controller: "orderController",
			action: "getAllOrders",
		});

		const orders = await Order.find().populate("userId").populate("productId");
		logger.info("Orders fetched successfully", {
			controller: "orderController",
			action: "getAllOrders",
			count: orders.length,
		});

		return res.status(200).json({
			success: true,
			count: orders.length,
			data: orders,
		});
	} catch (error) {
		logger.error("Failed to fetch orders", {
			controller: "orderController",
			action: "getAllOrders",
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getOrderById = async (req, res) => {
	try {
		const { orderId } = req.params;
		logger.info("Fetching order by id", {
			controller: "orderController",
			action: "getOrderById",
			orderId,
		});
		const order = await Order.findById(orderId)
			.populate("userId")
			.populate("productId");

		if (!order) {
			logger.warn("Order not found", {
				controller: "orderController",
				action: "getOrderById",
				orderId,
			});
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}
		logger.info("Order fetched successfully", {
			controller: "orderController",
			action: "getOrderById",
			orderId,
			status: order.status,
			totalAmount: order.totalAmount,
		});

		return res.status(200).json({
			success: true,
			data: order,
		});
	} catch (error) {
		logger.error("Failed to fetch order", {
			controller: "orderController",
			action: "getOrderById",
			orderId,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const cancelOrder = async (req, res) => {
	try {
		const { orderId } = req.params;
		logger.info("Order cancellation requested", {
			controller: "orderController",
			action: "cancelOrder",
			orderId,
		});
		const order = await Order.findById(orderId);

		if (!order) {
			logger.warn("Order cancellation failed - order not found", {
				controller: "orderController",
				action: "cancelOrder",
				orderId,
			});
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		if (order.status === "CANCELLED") {
			logger.warn("Order already cancelled", {
				controller: "orderController",
				action: "cancelOrder",
				orderId,
			});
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
		logger.info("Order cancelled successfully", {
			controller: "orderController",
			action: "cancelOrder",
			orderId,
			productId: order.productId,
			quantity: order.quantity,
		});
		return res.status(200).json({
			success: true,
			message: "Order cancelled successfully",
			data: order,
		});
	} catch (error) {
		logger.error("Order cancellation failed", {
			controller: "orderController",
			action: "cancelOrder",
			orderId: req.params.orderId,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

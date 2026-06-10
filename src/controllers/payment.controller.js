import crypto from "crypto";
import db from "../models/index.js";
// import logger from "../config/winston.js";
import logger from "../config/pino.js";
const { Order, Payment } = db;
export const mockPaymentGateway = async (amount) => {
	await new Promise((resolve) => setTimeout(resolve, 1000));

	const random = Math.random();

	if (random < 0.3) {
		throw new Error("Payment gateway timeout");
	}

	return {
		transactionId: crypto.randomUUID(),
		status: "SUCCESS",
	};
};

export const processPayment = async (req, res) => {
	try {
		const { orderId } = req.params;

		logger.info("Payment processing started", {
			controller: "paymentController",
			action: "processPayment",
			orderId,
		});

		const order = await Order.findById(orderId);

		if (!order) {
			logger.warn("Payment attempted for non-existent order", {
				controller: "paymentController",
				action: "processPayment",
				orderId,
			});

			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		if (order.status === "CONFIRMED") {
			logger.warn("Duplicate payment attempt", {
				controller: "paymentController",
				action: "processPayment",
				orderId,
				orderStatus: order.status,
			});

			return res.status(400).json({
				success: false,
				message: "Payment already completed",
			});
		}

		const payment = await Payment.create({
			orderId: order._id,
			userId: order.userId,
			amount: order.totalAmount,
			status: "PENDING",
		});

		logger.info("Payment record created", {
			controller: "paymentController",
			action: "processPayment",
			paymentId: payment._id,
			orderId,
			userId: order.userId,
			amount: order.totalAmount,
		});

		try {
			logger.info("Calling payment gateway", {
				controller: "paymentController",
				action: "processPayment",
				paymentId: payment._id,
				orderId,
				amount: order.totalAmount,
			});

			const response = await mockPaymentGateway(order.totalAmount);

			logger.info("Payment gateway response received", {
				controller: "paymentController",
				action: "processPayment",
				paymentId: payment._id,
				transactionId: response.transactionId,
				status: response.status,
			});

			payment.status = "SUCCESS";
			payment.transactionId = response.transactionId;

			await payment.save();

			order.status = "CONFIRMED";
			await order.save();

			logger.info("Order confirmed after successful payment", {
				controller: "paymentController",
				action: "processPayment",
				orderId: order._id,
				paymentId: payment._id,
				transactionId: payment.transactionId,
			});

			return res.status(200).json({
				success: true,
				message: "Payment successful",
				data: payment,
			});
		} catch (error) {
			payment.status = "FAILED";
			payment.failureReason = error.message;

			await payment.save();

			logger.error("Payment gateway failed", {
				controller: "paymentController",
				action: "processPayment",
				orderId,
				paymentId: payment._id,
				amount: order.totalAmount,
				errorMessage: error.message,
				stack: error.stack,
			});

			return res.status(400).json({
				success: false,
				message: "Payment failed",
				data: payment,
			});
		}
	} catch (error) {
		logger.error("Payment processing failed unexpectedly", {
			controller: "paymentController",
			action: "processPayment",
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
export const getAllPayments = async (req, res) => {
	try {
		logger.info("Fetching all payments", {
			controller: "paymentController",
			action: "getAllPayments",
		});
		const payments = await Payment.find()
			.populate("userId")
			.populate("orderId");

		logger.info("Payments fetched successfully", {
			controller: "paymentController",
			action: "getAllPayments",
			count: payments.length,
		});

		return res.status(200).json({
			success: true,
			count: payments.length,
			data: payments,
		});
	} catch (error) {
		logger.error("Failed to fetch payments", {
			controller: "paymentController",
			action: "getAllPayments",
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const getPaymentById = async (req, res) => {
	try {
		logger.info("Fetching payment by id", {
			controller: "paymentController",
			action: "getPaymentById",
			paymentId,
		});
		const { paymentId } = req.params;

		const payment = await Payment.findById(paymentId)
			.populate("userId")
			.populate("orderId");

		if (!payment) {
			logger.warn("Payment not found", {
				controller: "paymentController",
				action: "getPaymentById",
				paymentId,
			});
			return res.status(404).json({
				success: false,
				message: "Payment not found",
			});
		}
		logger.info("Payment fetched successfully", {
			controller: "paymentController",
			action: "getPaymentById",
			paymentId,
			status: payment.status,
			transactionId: payment.transactionId,
		});
		return res.status(200).json({
			success: true,
			data: payment,
		});
	} catch (error) {
		logger.error("Failed to fetch payment", {
			controller: "paymentController",
			action: "getPaymentById",
			paymentId,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

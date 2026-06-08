import crypto from "crypto";
import db from "../models/index.js";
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

		const order = await Order.findById(orderId);

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		if (order.status === "CONFIRMED") {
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

		try {
			const response = await mockPaymentGateway(order.totalAmount);

			payment.status = "SUCCESS";

			payment.transactionId = response.transactionId;

			await payment.save();

			order.status = "CONFIRMED";

			await order.save();

			return res.status(200).json({
				success: true,
				message: "Payment successful",
				data: payment,
			});
		} catch (error) {
			payment.status = "FAILED";

			payment.failureReason = error.message;

			await payment.save();

			return res.status(400).json({
				success: false,
				message: "Payment failed",
				data: payment,
			});
		}
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getAllPayments = async (req, res) => {
	try {
		const payments = await Payment.find()
			.populate("userId")
			.populate("orderId");

		return res.status(200).json({
			success: true,
			count: payments.length,
			data: payments,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const getPaymentById = async (req, res) => {
	try {
		const { paymentId } = req.params;

		const payment = await Payment.findById(paymentId)
			.populate("userId")
			.populate("orderId");

		if (!payment) {
			return res.status(404).json({
				success: false,
				message: "Payment not found",
			});
		}

		return res.status(200).json({
			success: true,
			data: payment,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

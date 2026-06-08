import express from "express";

import {
	processPayment,
	getAllPayments,
	getPaymentById,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.get("/", getAllPayments);
router.get("/:paymentId", getPaymentById);

router.post("/:orderId", processPayment);

export default router;

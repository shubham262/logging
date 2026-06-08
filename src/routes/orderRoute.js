import express from "express";

import {
	createOrder,
	getAllOrders,
	getOrderById,
	cancelOrder,
} from "../controllers/order.controller.js";

const router = express.Router();

router.get("/", getAllOrders);
router.get("/:orderId", getOrderById);

router.post("/", createOrder);

router.patch("/:orderId/cancel", cancelOrder);

export default router;

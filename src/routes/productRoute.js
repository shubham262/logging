import express from "express";
import {
	createProduct,
	createProductsInBulk,
	getAllProducts,
	updateProduct,
	deleteProduct,
} from "../controllers/product.controller.js";

const router = express.Router();

router.get("/", getAllProducts);
router.post("/", createProduct);
router.post("/bulk", createProductsInBulk);
router.put("/:productId", updateProduct);
router.delete("/:productId", deleteProduct);

export default router;

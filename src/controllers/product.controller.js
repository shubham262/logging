// import logger from "../config/winston.js";
import logger from "../config/pino.js";
import db from "../models/index.js";

const { Product } = db;

export const getAllProducts = async (req, res) => {
	try {
		logger.info("Fetching all products", {
			controller: "productController",
			action: "getAllProducts",
		});

		const products = await Product.find();

		logger.info("Products fetched successfully", {
			controller: "productController",
			action: "getAllProducts",
			count: products.length,
		});

		return res.status(200).json({
			success: true,
			count: products.length,
			data: products,
		});
	} catch (error) {
		logger.error("Failed to fetch products", {
			controller: "productController",
			action: "getAllProducts",
			message: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const createProduct = async (req, res) => {
	try {
		logger.info("Create product request received", {
			controller: "productController",
			action: "createProduct",
			payload: req.body,
		});

		const { name, price, stock } = req.body;

		const product = await Product.create({
			name,
			price,
			stock,
		});

		logger.info("Product created successfully", {
			controller: "productController",
			action: "createProduct",
			productId: product._id,
			productName: product.name,
		});

		return res.status(201).json({
			success: true,
			data: product,
		});
	} catch (error) {
		logger.error("Failed to create product", {
			controller: "productController",
			action: "createProduct",
			payload: req.body,
			message: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const createProductsInBulk = async (req, res) => {
	try {
		logger.info("Bulk product creation started", {
			controller: "productController",
			action: "createProductsInBulk",
			productCount: req.body.products?.length || 0,
		});

		const products = req.body.products;

		const createdProducts = await Product.insertMany(products);

		logger.info("Bulk product creation completed", {
			controller: "productController",
			action: "createProductsInBulk",
			createdCount: createdProducts.length,
		});

		return res.status(201).json({
			success: true,
			count: createdProducts.length,
			data: createdProducts,
		});
	} catch (error) {
		logger.error("Bulk product creation failed", {
			controller: "productController",
			action: "createProductsInBulk",
			message: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const updateProduct = async (req, res) => {
	try {
		const { productId } = req.params;

		logger.info("Updating product", {
			controller: "productController",
			action: "updateProduct",
			productId,
			updates: req.body,
		});

		const updatedProduct = await Product.findByIdAndUpdate(
			productId,
			req.body,
			{
				returnDocument: "after",
				runValidators: true,
			}
		);

		if (!updatedProduct) {
			logger.warn("Product not found for update", {
				controller: "productController",
				action: "updateProduct",
				productId,
			});

			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		logger.info("Product updated successfully", {
			controller: "productController",
			action: "updateProduct",
			productId,
		});

		return res.status(200).json({
			success: true,
			data: updatedProduct,
		});
	} catch (error) {
		logger.error("Failed to update product", {
			controller: "productController",
			action: "updateProduct",
			productId: req.params.productId,
			message: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const deleteProduct = async (req, res) => {
	try {
		const { productId } = req.params;

		logger.info("Deleting product", {
			controller: "productController",
			action: "deleteProduct",
			productId,
		});

		const product = await Product.findByIdAndDelete(productId);

		if (!product) {
			logger.warn("Product not found for deletion", {
				controller: "productController",
				action: "deleteProduct",
				productId,
			});

			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		logger.info("Product deleted successfully", {
			controller: "productController",
			action: "deleteProduct",
			productId,
			productName: product.name,
		});

		return res.status(200).json({
			success: true,
			message: "Product deleted successfully",
		});
	} catch (error) {
		logger.error("Failed to delete product", {
			controller: "productController",
			action: "deleteProduct",
			productId: req.params.productId,
			message: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

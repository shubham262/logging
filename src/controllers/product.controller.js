import logger from "../config/winston.js";
import db from "../models/index.js";

const { Product } = db;

export const getAllProducts = async (req, res) => {
	try {
		const products = await Product.find();

		return res.status(200).json({
			success: true,
			count: products.length,
			data: products,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const createProduct = async (req, res) => {
	try {
		const { name, price, stock } = req.body;

		const product = await Product.create({
			name,
			price,
			stock,
		});
		console.log("Product Created");
		logger.info("Product Created");
		return res.status(201).json({
			success: true,
			data: product,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const createProductsInBulk = async (req, res) => {
	try {
		const products = req.body.products;

		const createdProducts = await Product.insertMany(products);
		console.log("Product Created");
		logger.info("Product Created");
		return res.status(201).json({
			success: true,
			count: createdProducts.length,
			data: createdProducts,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const updateProduct = async (req, res) => {
	try {
		const { productId } = req.params;

		const updatedProduct = await Product.findByIdAndUpdate(
			productId,
			req.body,
			{
				returnDocument: "after",
				runValidators: true,
			}
		);

		if (!updatedProduct) {
			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		return res.status(200).json({
			success: true,
			data: updatedProduct,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

export const deleteProduct = async (req, res) => {
	try {
		const { productId } = req.params;

		const product = await Product.findByIdAndDelete(productId);

		if (!product) {
			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Product deleted successfully",
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

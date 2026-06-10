// import logger from "../config/winston.js";

import logger from "../config/pino.js";
import db from "../models/index.js";

const { User } = db;
export const createUser = async (req, res) => {
	try {
		const { name, email } = req.body;
		// logger.info("User creation requested", {
		// 	controller: "userController",
		// 	action: "createUser",
		// 	email,
		// 	name,
		// });
		const existingUser = await User.findOne({ email });

		if (existingUser) {
			logger.warn("User creation failed - user already exists", {
				controller: "userController",
				action: "createUser",
				email,
			});
			return res.status(400).json({
				success: false,
				message: "User already exists",
			});
		}

		const user = await User.create({
			name,
			email,
		});
		// logger.info("User created successfully", {
		// 	controller: "userController",
		// 	action: "createUser",
		// 	userId: user._id,
		// 	email: user.email,
		// 	name: user.name,
		// });
		return res.status(201).json({
			success: true,
			data: user,
		});
	} catch (error) {
		logger.error("User creation failed", {
			controller: "userController",
			action: "createUser",
			email: req.body.email,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getAllUsers = async (req, res) => {
	try {
		logger.info("Fetching all users", {
			controller: "userController",
			action: "getAllUsers",
		});

		const users = await User.find();

		logger.info("Users fetched successfully", {
			controller: "userController",
			action: "getAllUsers",
			count: users.length,
		});

		return res.status(200).json({
			success: true,
			count: users.length,
			data: users,
		});
	} catch (error) {
		logger.error("Failed to fetch users", {
			controller: "userController",
			action: "getAllUsers",
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getUserById = async (req, res) => {
	try {
		const { userId } = req.params;
		logger.info("Fetching user by id", {
			controller: "userController",
			action: "getUserById",
			userId,
		});
		const user = await User.findById(userId);

		if (!user) {
			logger.warn("User not found", {
				controller: "userController",
				action: "getUserById",
				userId,
			});
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		logger.info("User fetched successfully", {
			controller: "userController",
			action: "getUserById",
			userId: user._id,
			email: user.email,
		});
		return res.status(200).json({
			success: true,
			data: user,
		});
	} catch (error) {
		logger.error("Failed to fetch user", {
			controller: "userController",
			action: "getUserById",
			userId: req.params.userId,
			errorMessage: error.message,
			stack: error.stack,
		});

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const deleteUser = async (req, res) => {
	try {
		const { userId } = req.params;
		logger.info("User deletion requested", {
			controller: "userController",
			action: "deleteUser",
			userId,
		});
		const user = await User.findByIdAndDelete(userId);

		if (!user) {
			logger.warn("User deletion failed - user not found", {
				controller: "userController",
				action: "deleteUser",
				userId,
			});
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		logger.info("User deleted successfully", {
			controller: "userController",
			action: "deleteUser",
			userId: user._id,
			email: user.email,
		});
		return res.status(200).json({
			success: true,
			message: "User deleted successfully",
		});
	} catch (error) {
		logger.error("User deletion failed", {
			controller: "userController",
			action: "deleteUser",
			userId: req.params.userId,
			errorMessage: error.message,
			stack: error.stack,
		});
		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

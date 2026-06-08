import db from "../models/index.js";

const { User } = db;
export const createUser = async (req, res) => {
	try {
		const { name, email } = req.body;

		const existingUser = await User.findOne({ email });

		if (existingUser) {
			return res.status(400).json({
				success: false,
				message: "User already exists",
			});
		}

		const user = await User.create({
			name,
			email,
		});

		return res.status(201).json({
			success: true,
			data: user,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getAllUsers = async (req, res) => {
	try {
		const users = await User.find();

		return res.status(200).json({
			success: true,
			count: users.length,
			data: users,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const getUserById = async (req, res) => {
	try {
		const { userId } = req.params;

		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		return res.status(200).json({
			success: true,
			data: user,
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
export const deleteUser = async (req, res) => {
	try {
		const { userId } = req.params;

		const user = await User.findByIdAndDelete(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		return res.status(200).json({
			success: true,
			message: "User deleted successfully",
		});
	} catch (error) {
		console.log(error);

		return res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};

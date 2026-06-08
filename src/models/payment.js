import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
	{
		orderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Order",
			required: true,
		},

		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},

		amount: {
			type: Number,
			required: true,
		},

		status: {
			type: String,
			enum: ["PENDING", "SUCCESS", "FAILED"],
			default: "PENDING",
		},

		failureReason: {
			type: String,
		},
	},
	{
		timestamps: true,
	}
);

export const Payment = mongoose.model("Payment", paymentSchema);

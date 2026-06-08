import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI;
export const handleMongoDbConnection = async () => {
	try {
		await mongoose.connect(MONGO_URI);
		console.log("mongodb connection successfull");
	} catch (error) {
		console.log("error==>handleMongoDBConnection", error);
	}
};

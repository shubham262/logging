import express from "express";
import cors from "cors";

import { handleMongoDbConnection } from "./src/config/index.js";

import productRoutes from "./src/routes/productRoute.js";
import orderRoutes from "./src/routes/orderRoute.js";
import paymentRoutes from "./src/routes/paymentRoute.js";
import userRoutes from "./src/routes/userRoute.js";
import { requestMiddleware } from "./src/middleware/requestMiddleware.js";
const app = express();

await handleMongoDbConnection();

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(requestMiddleware);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

app.listen(PORT, () => {
	console.log(`Server started at port ${PORT}`);
});

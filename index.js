import express from "express";
import cors from "cors";

import { handleMongoDbConnection } from "./src/config/index.js";

import productRoutes from "./src/routes/product.routes.js";
import orderRoutes from "./src/routes/order.routes.js";
import paymentRoutes from "./src/routes/payment.routes.js";

const app = express();

await handleMongoDbConnection();

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

app.listen(PORT, () => {
	console.log(`Server started at port ${PORT}`);
});

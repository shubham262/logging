import { v4 as uuidv4 } from "uuid";
import logger from "../config/winston.js";

export const requestMiddleware = (req, res, next) => {
	const requestId = uuidv4();
	req.requestId = requestId;
	logger.info("REQUEST_STARTED", {
		requestId: req.requestId,
		method: req.method,
		url: req.originalUrl,
	});
	const startTime = Date.now();

	res.on("finish", () => {
		const duration = Date.now() - startTime;
		logger.info("REQUEST_COMPLETED", {
			requestId: req.requestId,
			method: req.method,
			url: req.originalUrl,
			durationInMs: duration,
		});
	});

	next();
};

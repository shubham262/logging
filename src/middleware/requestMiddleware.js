import logger from "../config/winston.js";
import { v4 as uuidv4 } from "uuid";

export const requestLogger = (req, res, next) => {
	req.requestId = uuidv4();
	const startTime = Date.now();

	logger.info("REQUEST_STARTED", {
		requestId: req.requestId,
		method: req.method,
		url: req.originalUrl,
	});

	res.on("finish", () => {
		const duration = Date.now() - startTime;

		logger.info("REQUEST_COMPLETED", {
			requestId: req.requestId,
			method: req.method,
			url: req.originalUrl,
			statusCode: res.statusCode,
			durationMs: duration,
		});
	});

	next();
};

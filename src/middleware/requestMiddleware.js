import { v4 as uuidv4 } from "uuid";
// import logger from "../config/winston.js";
import logger from "../config/pino.js";

export const requestMiddleware = (req, res, next) => {
	const requestId = uuidv4();
	req.requestId = requestId;
	const middleWareLogger = logger.child({
		requestId: req.requestId,
		method: req.method,
		url: req.originalUrl,
	});
	middleWareLogger.info("REQUEST_STARTED");
	// logger.info("REQUEST_STARTED", {
	// 	requestId: req.requestId,
	// 	method: req.method,
	// 	url: req.originalUrl,
	// });
	const startTime = Date.now();

	res.on("finish", () => {
		const duration = Date.now() - startTime;
		middleWareLogger.info(
			{
				durationInMs: duration,
			},
			"REQUEST_COMPLETED"
		);
		// logger.info("REQUEST_COMPLETED", {
		// 	requestId: req.requestId,
		// 	method: req.method,
		// 	url: req.originalUrl,
		// 	durationInMs: duration,
		// });
	});

	next();
};

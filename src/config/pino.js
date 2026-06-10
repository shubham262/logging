import pino from "pino";
const logger = pino({
	transport: {
		targets: [
			{
				target: "pino-pretty",
				options: {
					colorize: true,
				},
			},
			{
				target: "pino/file",
				options: {
					destination: "pinoLogs/error.log",
					mkdir: true,
				},
				level: "error",
			},
			{
				target: "pino/file",
				options: {
					destination: "pinoLogs/warn.log",
					mkdir: true,
				},
				level: "warn",
			},
			{
				target: "pino/file",
				options: {
					destination: "pinoLogs/combined.log",
					mkdir: true,
				},
			},
		],
	},
});

export default logger;

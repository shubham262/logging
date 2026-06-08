import express from "express";

import {
	createUser,
	getAllUsers,
	getUserById,
	deleteUser,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/", getAllUsers);
router.get("/:userId", getUserById);

router.post("/", createUser);

router.delete("/:userId", deleteUser);

export default router;

import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
    createMemory,
    getMemory,
    saveConversation,
   
} from "../controllers/memory.controller.js";

const router = express.Router();

router.post("/", protect, createMemory);

router.get("/:repoId", protect, getMemory);

router.post("/conversation", protect, saveConversation);


export default router;
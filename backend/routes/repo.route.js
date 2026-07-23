import express from "express";

import {
  createRepo,
  getRepositories,
  getActiveRepo,
  setActiveRepo,
  deleteRepository
} from "../controllers/repo.controller.js";

import protect from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createRepo);

router.get("/", protect, getRepositories);

router.get("/active", protect, getActiveRepo);

router.patch("/:repoId/active", protect, setActiveRepo);

router.delete("/:repoId", protect, deleteRepository);

export default router;
import { Router } from "express";
import { listResumes, getResume, uploadResume, analyzeResume, deleteResume } from "../controllers/resume.controller";
import { protect } from "../middleware/protect";

const router = Router();

router.use(protect);

router.get("/", listResumes);
router.get("/:id", getResume);
router.post("/upload", uploadResume);
router.post("/analyze", analyzeResume);
router.delete("/:id", deleteResume);

export default router;

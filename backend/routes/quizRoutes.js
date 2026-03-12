import express from "express";
import { addQuiz, getAllQuizzes } from "../controllers/quizController.js";

const router = express.Router();

router.post("/", addQuiz);
router.get("/", getAllQuizzes);

export default router;

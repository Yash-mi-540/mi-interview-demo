import express from "express";
import multer from "multer";

import { generateQuestion } from "../services/question.service.js";
import { textToSpeech } from "../services/tts.service.js";
import { speechToText } from "../services/stt.service.js";
import { evaluateAnswer } from "../services/evaluation.service.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// STEP 1: Start interview
router.post("/start", async (req, res) => {
  const { role, level } = req.body;

  console.log("check -->>", role, level);

  const questionData = await generateQuestion(role, level);

  console.log("questionData -->>", questionData);

  const audioBuffer = await textToSpeech(questionData.question);

  console.log("audioBuffer -->>", audioBuffer);

  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("X-Question-Text", questionData.question);
  res.send(audioBuffer);
});

// STEP 2: Submit spoken answer
router.post("/answer", upload.single("audio"), async (req, res) => {
  const { question } = req.body;

  const answerText = await speechToText(req.file.path);
  const evaluation = await evaluateAnswer(question, answerText);

  const feedbackText = `
Strengths: ${evaluation.strengths.join(", ")}
Gaps: ${evaluation.gaps.join(", ")}
Improvements: ${evaluation.improvements.join(", ")}
`;

  const feedbackAudio = await textToSpeech(feedbackText);

  res.json({
    answerText,
    evaluation,
    feedbackAudioBase64: feedbackAudio.toString("base64"),
  });
});

export default router;

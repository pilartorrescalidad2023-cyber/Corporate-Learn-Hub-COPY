import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, evaluationsTable, questionsTable, attemptsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/courses/:courseId/evaluations", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw, 10);
  const evaluations = await db.select().from(evaluationsTable)
    .where(eq(evaluationsTable.courseId, courseId));
  res.json(evaluations);
});

router.post("/courses/:courseId/evaluations", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw, 10);
  const { title, description, passingScore } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  const [evaluation] = await db.insert(evaluationsTable).values({
    courseId,
    title,
    description: description ?? null,
    passingScore: passingScore ?? 70,
  }).returning();
  res.status(201).json(evaluation);
});

router.get("/evaluations/:evaluationId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.evaluationId) ? req.params.evaluationId[0] : req.params.evaluationId;
  const id = parseInt(raw, 10);
  const [evaluation] = await db.select().from(evaluationsTable).where(eq(evaluationsTable.id, id));
  if (!evaluation) {
    res.status(404).json({ error: "Evaluation not found" });
    return;
  }
  const questions = await db.select().from(questionsTable)
    .where(eq(questionsTable.evaluationId, id))
    .orderBy(questionsTable.orderIndex);
  res.json({ ...evaluation, questions });
});

router.post("/evaluations/:evaluationId/questions", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.evaluationId) ? req.params.evaluationId[0] : req.params.evaluationId;
  const evaluationId = parseInt(raw, 10);
  const { questionText, options, correctOptionIndex, orderIndex } = req.body;
  if (!questionText || !options || correctOptionIndex === undefined) {
    res.status(400).json({ error: "questionText, options, and correctOptionIndex are required" });
    return;
  }
  const [question] = await db.insert(questionsTable).values({
    evaluationId,
    questionText,
    options,
    correctOptionIndex,
    orderIndex: orderIndex ?? 0,
  }).returning();
  res.status(201).json(question);
});

router.patch("/questions/:questionId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.questionId) ? req.params.questionId[0] : req.params.questionId;
  const id = parseInt(raw, 10);
  const { questionText, options, correctOptionIndex, orderIndex } = req.body;
  const [question] = await db.update(questionsTable).set({
    ...(questionText !== undefined && { questionText }),
    ...(options !== undefined && { options }),
    ...(correctOptionIndex !== undefined && { correctOptionIndex }),
    ...(orderIndex !== undefined && { orderIndex }),
  }).where(eq(questionsTable.id, id)).returning();
  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }
  res.json(question);
});

router.delete("/questions/:questionId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.questionId) ? req.params.questionId[0] : req.params.questionId;
  const id = parseInt(raw, 10);
  await db.delete(questionsTable).where(eq(questionsTable.id, id));
  res.sendStatus(204);
});

router.post("/evaluations/:evaluationId/attempts", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.evaluationId) ? req.params.evaluationId[0] : req.params.evaluationId;
  const evaluationId = parseInt(raw, 10);
  const { answers } = req.body;
  if (!answers || !Array.isArray(answers)) {
    res.status(400).json({ error: "answers array is required" });
    return;
  }
  const [evaluation] = await db.select().from(evaluationsTable).where(eq(evaluationsTable.id, evaluationId));
  if (!evaluation) {
    res.status(404).json({ error: "Evaluation not found" });
    return;
  }
  const questions = await db.select().from(questionsTable).where(eq(questionsTable.evaluationId, evaluationId));
  let correct = 0;
  for (const answer of answers) {
    const question = questions.find(q => q.id === answer.questionId);
    if (question && question.correctOptionIndex === answer.selectedOptionIndex) {
      correct++;
    }
  }
  const totalQuestions = questions.length;
  const score = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
  const passed = score >= evaluation.passingScore;
  const [attempt] = await db.insert(attemptsTable).values({
    evaluationId,
    userId: req.user.id,
    score,
    totalQuestions,
    passed,
  }).returning();
  res.status(201).json(attempt);
});

router.get("/evaluations/:evaluationId/attempts", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.evaluationId) ? req.params.evaluationId[0] : req.params.evaluationId;
  const evaluationId = parseInt(raw, 10);
  const attempts = await db.select().from(attemptsTable)
    .where(and(eq(attemptsTable.evaluationId, evaluationId), eq(attemptsTable.userId, req.user.id)))
    .orderBy(attemptsTable.createdAt);
  res.json(attempts);
});

export default router;

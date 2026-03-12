import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, modulesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/courses/:courseId/modules", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw, 10);
  const modules = await db.select().from(modulesTable)
    .where(eq(modulesTable.courseId, courseId))
    .orderBy(modulesTable.orderIndex);
  res.json(modules);
});

router.post("/courses/:courseId/modules", async (req, res): Promise<void> => {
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
  const { title, description, orderIndex } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  const [module] = await db.insert(modulesTable).values({
    courseId,
    title,
    description: description ?? null,
    orderIndex: orderIndex ?? 0,
  }).returning();
  res.status(201).json(module);
});

router.patch("/modules/:moduleId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.moduleId) ? req.params.moduleId[0] : req.params.moduleId;
  const id = parseInt(raw, 10);
  const { title, description, orderIndex } = req.body;
  const [module] = await db.update(modulesTable).set({
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(orderIndex !== undefined && { orderIndex }),
  }).where(eq(modulesTable.id, id)).returning();
  if (!module) {
    res.status(404).json({ error: "Module not found" });
    return;
  }
  res.json(module);
});

router.delete("/modules/:moduleId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.moduleId) ? req.params.moduleId[0] : req.params.moduleId;
  const id = parseInt(raw, 10);
  await db.delete(modulesTable).where(eq(modulesTable.id, id));
  res.sendStatus(204);
});

export default router;

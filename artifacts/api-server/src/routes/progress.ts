import { Router, type IRouter } from "express";
import { eq, and, count } from "drizzle-orm";
import { db, progressTable, modulesTable } from "@workspace/db";
import { activityLogsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/progress", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const progress = await db.select().from(progressTable)
    .where(eq(progressTable.userId, req.user.id))
    .orderBy(progressTable.completedAt);
  res.json(progress);
});

router.post("/progress", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { moduleId, courseId } = req.body;
  if (!moduleId || !courseId) {
    res.status(400).json({ error: "moduleId and courseId are required" });
    return;
  }
  // Check if already completed
  const existing = await db.select().from(progressTable)
    .where(and(eq(progressTable.userId, req.user.id), eq(progressTable.moduleId, moduleId)));
  if (existing.length > 0) {
    res.status(201).json(existing[0]);
    return;
  }
  const [progress] = await db.insert(progressTable).values({
    userId: req.user.id,
    moduleId,
    courseId,
  }).returning();
  await db.insert(activityLogsTable).values({
    userId: req.user.id,
    action: "module_completed",
    details: `Completed module ${moduleId} in course ${courseId}`,
  });
  res.status(201).json(progress);
});

router.get("/courses/:courseId/progress", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw, 10);
  const totalModulesResult = await db.select({ count: count() }).from(modulesTable)
    .where(eq(modulesTable.courseId, courseId));
  const totalModules = totalModulesResult[0]?.count ?? 0;
  const completedModulesResult = await db.select({ count: count() }).from(progressTable)
    .where(and(eq(progressTable.userId, req.user.id), eq(progressTable.courseId, courseId)));
  const completedModules = completedModulesResult[0]?.count ?? 0;
  const percentComplete = totalModules > 0 ? Math.round((Number(completedModules) / Number(totalModules)) * 100) : 0;
  res.json({ courseId, totalModules: Number(totalModules), completedModules: Number(completedModules), percentComplete });
});

export default router;

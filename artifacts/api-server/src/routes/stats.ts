import { Router, type IRouter } from "express";
import { db, usersTable, coursesTable, modulesTable, progressTable, attemptsTable, contentsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [[userCount], [courseCount], [moduleCount], [contentCount], [progressCount], [attemptCount]] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(coursesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(modulesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(contentsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(progressTable),
    db.select({ count: sql<number>`count(*)::int` }).from(attemptsTable),
  ]);

  res.json({
    users: userCount.count,
    courses: courseCount.count,
    modules: moduleCount.count,
    contents: contentCount.count,
    completions: progressCount.count,
    evaluationAttempts: attemptCount.count,
  });
});

export default router;

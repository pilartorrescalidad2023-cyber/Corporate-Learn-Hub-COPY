import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, coursesTable } from "@workspace/db";
import { activityLogsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const courses = await db.select().from(coursesTable).orderBy(coursesTable.createdAt);
  res.json(courses);
});

router.post("/courses", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const { title, description, coverImageUrl, isPublished } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  const [course] = await db.insert(coursesTable).values({
    title,
    description: description ?? null,
    coverImageUrl: coverImageUrl ?? null,
    isPublished: isPublished ?? false,
    createdByUserId: req.user.id,
  }).returning();
  await db.insert(activityLogsTable).values({
    userId: req.user.id,
    action: "course_created",
    details: `Created course: ${title}`,
  });
  res.status(201).json(course);
});

router.get("/courses/:courseId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const id = parseInt(raw, 10);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(course);
});

router.patch("/courses/:courseId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const id = parseInt(raw, 10);
  const { title, description, coverImageUrl, isPublished } = req.body;
  const [course] = await db.update(coursesTable).set({
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(coverImageUrl !== undefined && { coverImageUrl }),
    ...(isPublished !== undefined && { isPublished }),
  }).where(eq(coursesTable.id, id)).returning();
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(course);
});

router.delete("/courses/:courseId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const id = parseInt(raw, 10);
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.sendStatus(204);
});

export default router;

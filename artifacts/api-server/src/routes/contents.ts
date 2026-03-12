import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, contentsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/modules/:moduleId/contents", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const raw = Array.isArray(req.params.moduleId) ? req.params.moduleId[0] : req.params.moduleId;
  const moduleId = parseInt(raw, 10);
  const contents = await db.select().from(contentsTable)
    .where(eq(contentsTable.moduleId, moduleId))
    .orderBy(contentsTable.orderIndex);
  res.json(contents);
});

router.post("/modules/:moduleId/contents", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.moduleId) ? req.params.moduleId[0] : req.params.moduleId;
  const moduleId = parseInt(raw, 10);
  const { contentType, title, body, url, orderIndex } = req.body;
  if (!contentType || !title) {
    res.status(400).json({ error: "contentType and title are required" });
    return;
  }
  const [content] = await db.insert(contentsTable).values({
    moduleId,
    contentType,
    title,
    body: body ?? null,
    url: url ?? null,
    orderIndex: orderIndex ?? 0,
  }).returning();
  res.status(201).json(content);
});

router.patch("/contents/:contentId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.contentId) ? req.params.contentId[0] : req.params.contentId;
  const id = parseInt(raw, 10);
  const { contentType, title, body, url, orderIndex } = req.body;
  const [content] = await db.update(contentsTable).set({
    ...(contentType !== undefined && { contentType }),
    ...(title !== undefined && { title }),
    ...(body !== undefined && { body }),
    ...(url !== undefined && { url }),
    ...(orderIndex !== undefined && { orderIndex }),
  }).where(eq(contentsTable.id, id)).returning();
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }
  res.json(content);
});

router.delete("/contents/:contentId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "tutor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const raw = Array.isArray(req.params.contentId) ? req.params.contentId[0] : req.params.contentId;
  const id = parseInt(raw, 10);
  await db.delete(contentsTable).where(eq(contentsTable.id, id));
  res.sendStatus(204);
});

export default router;

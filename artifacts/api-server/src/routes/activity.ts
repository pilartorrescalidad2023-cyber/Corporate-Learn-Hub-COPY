import { Router, type IRouter } from "express";
import { db, activityLogsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/activity", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const logs = await db.select().from(activityLogsTable).orderBy(activityLogsTable.createdAt);
  res.json(logs);
});

export default router;

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import coursesRouter from "./courses";
import modulesRouter from "./modules";
import contentsRouter from "./contents";
import evaluationsRouter from "./evaluations";
import progressRouter from "./progress";
import activityRouter from "./activity";
import statsRouter from "./stats";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(coursesRouter);
router.use(modulesRouter);
router.use(contentsRouter);
router.use(evaluationsRouter);
router.use(progressRouter);
router.use(activityRouter);
router.use(statsRouter);
router.use(storageRouter);

export default router;

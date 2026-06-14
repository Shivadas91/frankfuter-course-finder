import { Router, type IRouter } from "express";
import healthRouter from "./health";
import coursesRouter from "./courses";
import leadsRouter from "./leads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(coursesRouter);
router.use(leadsRouter);

export default router;

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profilesRouter from "./profiles";
import tariffsRouter from "./tariffs";
import simulationsRouter from "./simulations";
import sensitivityRouter from "./sensitivity";
import scenariosRouter from "./scenarios";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profilesRouter);
router.use(tariffsRouter);
router.use(sensitivityRouter);
router.use(simulationsRouter);
router.use(scenariosRouter);
router.use(dashboardRouter);

export default router;

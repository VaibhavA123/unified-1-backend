import { Router } from "express";
import { getWeather } from "../controllers/weather_controller.js";
import { authAdd,authGet, authUpdate,authDelete } from "../controllers/weather_controller.js";

const router = Router();

router.post("/getWeather",getWeather);
router.post("/auth",authAdd);
router.get("/auth",authGet);
router.put("/auth/update", authUpdate);
router.delete("/auth/delete", authDelete);

export default router;
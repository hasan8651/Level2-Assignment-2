import { Router } from "express";
import { createEventController, deleteEventController, getAllEventsController, getSingleEventController, updateEventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { roleMiddleware } from "../../middleware/role.middleware";

const router = Router();

router.get("/", getAllEventsController);
router.get("/:id", getSingleEventController);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("organizer"),
  createEventController
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("organizer"),
  updateEventController
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("organizer"),
  deleteEventController
);

export default router;
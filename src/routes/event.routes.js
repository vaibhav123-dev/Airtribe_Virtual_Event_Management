import express from "express";
import { isOrganizer, verifyJWT } from "../middlewares/authMiddleware.js";
import {
  attendeeRegistration,
  deleteEvent,
  getAllEvents,
  getEvent,
  registerEvent,
  updateEvent,
} from "../controllers/event.controller.js";

const router = express.Router();

router
  .route("/")
  .post(verifyJWT, isOrganizer, registerEvent)
  .get(verifyJWT, getAllEvents);

router
  .route("/:id")
  .put(verifyJWT, isOrganizer, updateEvent)
  .delete(verifyJWT, isOrganizer, deleteEvent)
  .get(verifyJWT, isOrganizer, getEvent);

router.route("/:id/register").post(verifyJWT, attendeeRegistration);
export default router;

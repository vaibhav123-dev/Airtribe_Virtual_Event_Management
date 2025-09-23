import HTTP_STATUS from "../constants/constant.js";
import Event from "../models/event.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import sendEventRegistrationEmail from "../utils/emailService.js";
import eventValidationSchema from "../validations/event.validation.js";

export const registerEvent = async (req, res, next) => {
  try {
    const { description, date } = req.body;

    await eventValidationSchema.validateAsync({
      description,
      date,
    });

    const event = await Event.create({
      organizer: req.user._id,
      description,
      date,
    });

    if (!event) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid event data");
    }

    res
      .status(HTTP_STATUS.CREATED)
      .json(
        new ApiResponse(
          HTTP_STATUS.CREATED,
          { event },
          "Event created successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find();

    res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          { events },
          "Events fetched successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, date } = req.body;

    await eventValidationSchema.validateAsync({
      description,
      date,
    });

    const event = await Event.findById(id);

    if (!event) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Event not found");
    }

    event.description = description;
    event.date = date;
    event.participants = event.participants;
    await event.save();

    res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(HTTP_STATUS.OK, { event }, "Event updated successfully")
      );
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Event not found");
    }

    res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, {}, "Event deleted successfully"));
  } catch (error) {
    next(error);
  }
};

export const getEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Event not found");
    }

    res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(HTTP_STATUS.OK, { event }, "Event fetched successfully")
      );
  } catch (error) {
    next(error);
  }
};

export const attendeeRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    const userId = req.user._id;
    if (!event) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Event not found");
    }

    if (event.participants.includes(userId)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Already registerd for this event"
      );
    }

    event.participants.push(userId);
    await event.save();

    await sendEventRegistrationEmail(req?.user, event);
    res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          { event },
          "Event registred successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};

import {
  registerEvent,
  getAllEvents,
  updateEvent,
  deleteEvent,
  getEvent,
  attendeeRegistration,
} from "../../../src/controllers/event.controller.js";
import { jest } from "@jest/globals";
import Event from "../../../src/models/event.model.js";
import User from "../../../src/models/user.model.js";
import { ApiError } from "../../../src/utils/ApiError.js";
import HTTP_STATUS from "../../../src/constants/constant.js";
import {
  createTestOrganizer,
  createTestUser,
  createTestEvent,
} from "../../testHelpers.js";
import mongoose from "mongoose";

// Mock the email service
jest.mock("../../../src/utils/emailService.js", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(true),
}));

// Mock Express request and response
const mockRequest = (body = {}, params = {}, user = null) => ({
  body,
  params,
  user,
});

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnThis();
  res.json = jest.fn().mockReturnThis();
  return res;
};

describe("Event Controller Tests", () => {
  let organizer, attendee;

  beforeEach(async () => {
    // Create test users
    organizer = await createTestOrganizer();
    attendee = await createTestUser();
  });

  describe("registerEvent", () => {
    test("Should create a new event with valid data", async () => {
      const eventData = {
        description: "Test Event",
        date: new Date("2025-12-31"),
      };

      const req = mockRequest(eventData, {}, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await registerEvent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
      expect(res.json).toHaveBeenCalled();

      // Verify event was created in the database
      const events = await Event.find();
      expect(events).toHaveLength(1);
      expect(events[0].description).toBe(eventData.description);
      expect(events[0].organizer.toString()).toBe(organizer._id.toString());
    });

    test("Should not create an event with invalid data", async () => {
      // Missing description
      const invalidData = {
        date: new Date("2025-12-31"),
      };

      const req = mockRequest(invalidData, {}, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await registerEvent(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
    });
  });

  describe("getAllEvents", () => {
    test("Should return all events", async () => {
      // Create some test events
      await createTestEvent({ organizer: organizer._id });
      await createTestEvent({
        organizer: organizer._id,
        description: "Another Event",
        date: new Date("2025-11-30"),
      });

      const req = mockRequest();
      const res = mockResponse();
      const next = jest.fn();

      await getAllEvents(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      expect(res.json).toHaveBeenCalled();

      // Check that the response contains the events
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.data).toHaveProperty("events");
      expect(responseData.data.events).toHaveLength(2);
    });

    test("Should return empty array when no events exist", async () => {
      const req = mockRequest();
      const res = mockResponse();
      const next = jest.fn();

      await getAllEvents(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      expect(res.json).toHaveBeenCalled();

      // Check that the response contains an empty array
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.data).toHaveProperty("events");
      expect(responseData.data.events).toHaveLength(0);
    });
  });

  describe("getEvent", () => {
    test("Should return a specific event by ID", async () => {
      // Create a test event
      const event = await createTestEvent({ organizer: organizer._id });

      const req = mockRequest({}, { id: event._id }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await getEvent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      expect(res.json).toHaveBeenCalled();

      // Check that the response contains the event
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.data).toHaveProperty("event");
      expect(responseData.data.event._id.toString()).toBe(event._id.toString());
    });

    test("Should return error for non-existent event ID", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();

      const req = mockRequest({}, { id: nonExistentId }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await getEvent(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.NOT_FOUND);
      expect(error.message).toBe("Event not found");
    });
  });

  describe("updateEvent", () => {
    test("Should update an event with valid data", async () => {
      // Create a test event
      const event = await createTestEvent({ organizer: organizer._id });

      const updateData = {
        description: "Updated Event",
        date: new Date("2025-10-15"),
      };

      const req = mockRequest(updateData, { id: event._id }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await updateEvent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      expect(res.json).toHaveBeenCalled();

      // Verify event was updated in the database
      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.description).toBe(updateData.description);
      expect(updatedEvent.date.toISOString()).toBe(
        updateData.date.toISOString()
      );
    });

    test("Should not update a non-existent event", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();

      const updateData = {
        description: "Updated Event",
        date: new Date("2025-10-15"),
      };

      const req = mockRequest(updateData, { id: nonExistentId }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await updateEvent(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.NOT_FOUND);
      expect(error.message).toBe("Event not found");
    });
  });

  describe("deleteEvent", () => {
    test("Should delete an event", async () => {
      // Create a test event
      const event = await createTestEvent({ organizer: organizer._id });

      const req = mockRequest({}, { id: event._id }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await deleteEvent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      expect(res.json).toHaveBeenCalled();

      // Verify event was deleted from the database
      const deletedEvent = await Event.findById(event._id);
      expect(deletedEvent).toBeNull();
    });

    test("Should not delete a non-existent event", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();

      const req = mockRequest({}, { id: nonExistentId }, organizer);
      const res = mockResponse();
      const next = jest.fn();

      await deleteEvent(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.NOT_FOUND);
      expect(error.message).toBe("Event not found");
    });
  });

  describe("attendeeRegistration", () => {
    test("Should register an attendee for an event", async () => {
      // Create a test event
      const event = await createTestEvent({ organizer: organizer._id });

      const req = mockRequest({}, { id: event._id }, attendee);
      const res = mockResponse();
      const next = jest.fn();

      await attendeeRegistration(req, res, next);

      // expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      // expect(res.json).toHaveBeenCalled();

      // Verify attendee was added to the event
      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.participants[0].toString()).toBe(attendee._id.toString());
    });

    test("Should not register for a non-existent event", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();

      const req = mockRequest({}, { id: nonExistentId }, attendee);
      const res = mockResponse();
      const next = jest.fn();

      await attendeeRegistration(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.NOT_FOUND);
      expect(error.message).toBe("Event not found");
    });

    test("Should not register the same attendee twice", async () => {
      // Create a test event with the attendee already registered
      const event = await createTestEvent({
        organizer: organizer._id,
        participants: [attendee._id],
      });

      const req = mockRequest({}, { id: event._id }, attendee);
      const res = mockResponse();
      const next = jest.fn();

      await attendeeRegistration(req, res, next);

      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(error.message).toBe("Already registerd for this event");
    });
  });
});

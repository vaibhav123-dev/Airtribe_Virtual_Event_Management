import Event from '../../../src/models/event.model.js';
import User from '../../../src/models/user.model.js';
import mongoose from 'mongoose';
import { createTestOrganizer } from '../../testHelpers.js';

describe('Event Model Tests', () => {
  let organizer;

  // Create an organizer before tests
  beforeEach(async () => {
    organizer = await createTestOrganizer();
  });

  // Test data
  const getEventData = (organizerId) => ({
    organizer: organizerId,
    description: 'Test Event',
    date: new Date('2025-12-31'),
    participants: []
  });

  // Test event creation with valid data
  test('Should create a new event with valid data', async () => {
    const eventData = getEventData(organizer._id);
    const event = new Event(eventData);
    await event.save();
    
    expect(event._id).toBeDefined();
    expect(event.description).toBe('Test Event');
    expect(event.date).toEqual(new Date('2025-12-31'));
    expect(event.participants).toEqual([]);
    expect(event.organizer.toString()).toBe(organizer._id.toString());
  });

  // Test required fields
  test('Should require organizer, description, and date', async () => {
    // Test missing organizer
    const eventWithoutOrganizer = new Event({
      description: 'Test Event',
      date: new Date('2025-12-31'),
      participants: []
    });
    
    await expect(eventWithoutOrganizer.save()).rejects.toThrow();
    
    // Test missing description
    const eventWithoutDescription = new Event({
      organizer: organizer._id,
      date: new Date('2025-12-31'),
      participants: []
    });
    
    await expect(eventWithoutDescription.save()).rejects.toThrow();
    
    // Test missing date
    const eventWithoutDate = new Event({
      organizer: organizer._id,
      description: 'Test Event',
      participants: []
    });
    
    await expect(eventWithoutDate.save()).rejects.toThrow();
  });

  // Test timestamps
  test('Should have createdAt and updatedAt timestamps', async () => {
    const eventData = getEventData(organizer._id);
    const event = new Event(eventData);
    await event.save();
    
    expect(event.createdAt).toBeDefined();
    expect(event.updatedAt).toBeDefined();
    expect(event.createdAt instanceof Date).toBe(true);
    expect(event.updatedAt instanceof Date).toBe(true);
  });

  // Test participants array
  test('Should store participants as an array of strings', async () => {
    const eventData = {
      ...getEventData(organizer._id),
      participants: ['user1@example.com', 'user2@example.com']
    };
    
    const event = new Event(eventData);
    await event.save();
    
    expect(Array.isArray(event.participants)).toBe(true);
    expect(event.participants).toHaveLength(2);
    expect(event.participants).toContain('user1@example.com');
    expect(event.participants).toContain('user2@example.com');
  });

  // Test organizer reference
  test('Should reference a valid User as organizer', async () => {
    const eventData = getEventData(organizer._id);
    const event = new Event(eventData);
    await event.save();
    
    // Populate the organizer field
    const populatedEvent = await Event.findById(event._id).populate('organizer');
    
    expect(populatedEvent.organizer).toBeDefined();
    expect(populatedEvent.organizer._id.toString()).toBe(organizer._id.toString());
    expect(populatedEvent.organizer.name).toBe('Test Organizer');
    expect(populatedEvent.organizer.email).toBe('organizer@example.com');
    expect(populatedEvent.organizer.role).toBe('organizer');
  });

  // Test invalid organizer reference
  test('Should not allow invalid organizer reference', async () => {
    const invalidId = new mongoose.Types.ObjectId();
    const eventData = getEventData(invalidId);
    const event = new Event(eventData);
    
    // This should not throw because Mongoose doesn't validate references by default
    await event.save();
    
    // But when we try to populate, we should get null for the organizer
    const populatedEvent = await Event.findById(event._id).populate('organizer');
    expect(populatedEvent.organizer).toBeNull();
  });

  // Test adding participants
  test('Should allow adding participants', async () => {
    const eventData = getEventData(organizer._id);
    const event = new Event(eventData);
    await event.save();
    
    // Add participants
    event.participants.push('participant1@example.com');
    event.participants.push('participant2@example.com');
    await event.save();
    
    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.participants).toHaveLength(2);
    expect(updatedEvent.participants).toContain('participant1@example.com');
    expect(updatedEvent.participants).toContain('participant2@example.com');
  });
});

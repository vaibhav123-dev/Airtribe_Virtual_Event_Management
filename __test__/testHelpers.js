import User from '../src/models/user.model.js';
import Event from '../src/models/event.model.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

/**
 * Create a test user
 * @param {Object} userData - User data
 * @returns {Promise<Object>} - Created user
 */
export const createTestUser = async (userData = {}) => {
  const defaultUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'attendee'
  };

  const user = new User({
    ...defaultUser,
    ...userData
  });

  await user.save();
  return user;
};

/**
 * Create a test organizer
 * @returns {Promise<Object>} - Created organizer
 */
export const createTestOrganizer = async () => {
  return createTestUser({
    name: 'Test Organizer',
    email: 'organizer@example.com',
    role: 'organizer'
  });
};

/**
 * Create a test event
 * @param {Object} eventData - Event data
 * @returns {Promise<Object>} - Created event
 */
export const createTestEvent = async (eventData = {}) => {
  // Create an organizer if not provided
  if (!eventData.organizer) {
    const organizer = await createTestOrganizer();
    eventData.organizer = organizer._id;
  }

  const defaultEvent = {
    description: 'Test Event',
    date: new Date('2025-12-31'),
    participants: []
  };

  const event = new Event({
    ...defaultEvent,
    ...eventData
  });

  await event.save();
  return event;
};

/**
 * Generate a JWT token for testing
 * @param {Object} user - User object
 * @returns {string} - JWT token
 */
export const generateTestToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      email: user.email,
      role: user.role
    },
    process.env.TOKEN_SECRET || 'test-secret',
    {
      expiresIn: '1h'
    }
  );
};

/**
 * Generate a random MongoDB ObjectId
 * @returns {string} - Random ObjectId
 */
export const generateRandomId = () => {
  return new mongoose.Types.ObjectId().toString();
};

import User from '../../../src/models/user.model.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

describe('User Model Tests', () => {
  // Test data
  const userData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'attendee'
  };

  // Test password hashing
  test('Should hash the password before saving', async () => {
    const user = new User(userData);
    await user.save();
    
    // Password should be hashed, not plaintext
    expect(user.password).not.toBe('password123');
    
    // Verify it's a bcrypt hash
    expect(user.password).toMatch(/^\$2[aby]\$\d+\$/);
  });

  // Test password comparison
  test('Should correctly compare passwords', async () => {
    const user = new User(userData);
    await user.save();
    
    // Should match the correct password
    const isMatch = await user.matchPassword('password123');
    expect(isMatch).toBe(true);
    
    // Should not match an incorrect password
    const isNotMatch = await user.matchPassword('wrongpassword');
    expect(isNotMatch).toBe(false);
  });

  // Test JWT token generation
  test('Should generate a valid JWT token', async () => {
    // Mock the JWT_SECRET environment variable if not set
    process.env.TOKEN_SECRET = process.env.TOKEN_SECRET || 'test-secret';
    process.env.TOKEN_EXPIRY = process.env.TOKEN_EXPIRY || '1h';
    
    const user = new User(userData);
    await user.save();
    
    const token = user.generateAccessToken();
    
    // Token should be a string
    expect(typeof token).toBe('string');
    
    // Verify the token
    const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    
    // Token should contain user data
    expect(decoded._id.toString()).toBe(user._id.toString());
    expect(decoded.email).toBe(user.email);
    expect(decoded.role).toBe(user.role);
  });

  // Test user creation with required fields
  test('Should require name, email, and password', async () => {
    // Test missing name
    const userWithoutName = new User({
      email: 'test@example.com',
      password: 'password123'
    });
    
    await expect(userWithoutName.save()).rejects.toThrow();
    
    // Test missing email
    const userWithoutEmail = new User({
      name: 'Test User',
      password: 'password123'
    });
    
    await expect(userWithoutEmail.save()).rejects.toThrow();
    
    // Test missing password
    const userWithoutPassword = new User({
      name: 'Test User',
      email: 'test@example.com'
    });
    
    await expect(userWithoutPassword.save()).rejects.toThrow();
  });

  // Test default role
  test('Should set default role to attendee', async () => {
    const userWithoutRole = new User({
      name: 'Test User',
      email: 'noRole@example.com',
      password: 'password123'
    });
    
    await userWithoutRole.save();
    expect(userWithoutRole.role).toBe('attendee');
  });

  // Test email uniqueness
  test('Should not allow duplicate emails', async () => {
    // Create first user
    const user1 = new User(userData);
    await user1.save();
    
    // Try to create second user with same email
    const user2 = new User({
      name: 'Another User',
      email: 'test@example.com', // Same email
      password: 'anotherpassword'
    });
    
    await expect(user2.save()).rejects.toThrow();
  });
});

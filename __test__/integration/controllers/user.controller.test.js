import { registerUser, loginUser } from '../../../src/controllers/user.controller.js';
import { jest } from "@jest/globals";
import User from '../../../src/models/user.model.js';
import { ApiError } from '../../../src/utils/ApiError.js';
import HTTP_STATUS from '../../../src/constants/constant.js';
import jwt from 'jsonwebtoken';

// Mock Express request and response
const mockRequest = (body = {}) => ({
  body
});

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnThis();
  res.json = jest.fn().mockReturnThis();
  return res;
};

describe('User Controller Tests', () => {
  // Test data
  const validUserData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'attendee'
  };

  describe('registerUser', () => {
    test('Should register a new user with valid data', async () => {
      const req = mockRequest(validUserData);
      const res = mockResponse();
      const next = jest.fn();
      
      await registerUser(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
      expect(res.json).toHaveBeenCalled();
      
      // Verify user was created in the database
      const user = await User.findOne({ email: validUserData.email });
      expect(user).toBeDefined();
      expect(user.name).toBe(validUserData.name);
      expect(user.email).toBe(validUserData.email);
      expect(user.role).toBe(validUserData.role);
    });
    
    test('Should not register a user with duplicate email', async () => {
      // First create a user
      await User.create(validUserData);
      
      // Try to create another user with the same email
      const req = mockRequest(validUserData);
      const res = mockResponse();
      const next = jest.fn();
      
      await registerUser(req, res, next);
      
      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(error.message).toBe('User already exits');
    });
    
    test('Should not register a user with invalid data', async () => {
      // Missing name
      const invalidData = {
        email: 'test@example.com',
        password: 'password123'
      };
      
      const req = mockRequest(invalidData);
      const res = mockResponse();
      const next = jest.fn();
      
      await registerUser(req, res, next);
      
      // Should call next with an error
      expect(next).toHaveBeenCalled();
    });
  });

  describe('loginUser', () => {
    beforeEach(async () => {
      // Create a test user for login tests
      const user = new User(validUserData);
      await user.save();
    });
    
    test('Should login a user with valid credentials', async () => {
      const loginData = {
        email: validUserData.email,
        password: validUserData.password
      };
      
      const req = mockRequest(loginData);
      const res = mockResponse();
      const next = jest.fn();
      
      // Mock the generateToken function
      process.env.TOKEN_SECRET = process.env.TOKEN_SECRET || 'test-secret';
      process.env.TOKEN_EXPIRY = process.env.TOKEN_EXPIRY || '1h';
      
      await loginUser(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
      expect(res.json).toHaveBeenCalled();
      
      // Check that the response contains a token
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.data).toHaveProperty('token');
      
      // Verify the token is valid
      const token = responseData.data.token;
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
      expect(decoded).toHaveProperty('_id');
      expect(decoded).toHaveProperty('email', validUserData.email);
      expect(decoded).toHaveProperty('role', validUserData.role);
    });
    
    test('Should not login with incorrect password', async () => {
      const loginData = {
        email: validUserData.email,
        password: 'wrongpassword'
      };
      
      const req = mockRequest(loginData);
      const res = mockResponse();
      const next = jest.fn();
      
      await loginUser(req, res, next);
      
      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.UNAUTHORIZED);
      expect(error.message).toBe('Invalid credientials');
    });
    
    test('Should not login with non-existent email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };
      
      const req = mockRequest(loginData);
      const res = mockResponse();
      const next = jest.fn();
      
      await loginUser(req, res, next);
      
      // Should call next with an error
      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(ApiError);
      expect(error.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(error.message).toBe('User does not exist, please register');
    });
    
    test('Should not login with missing credentials', async () => {
      // Missing password
      const loginData = {
        email: validUserData.email
      };
      
      const req = mockRequest(loginData);
      const res = mockResponse();
      const next = jest.fn();
      
      await loginUser(req, res, next);
      
      // Should call next with an error
      expect(next).toHaveBeenCalled();
    });
  });
});

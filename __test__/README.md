# Virtual Event Management Platform - Tests

This directory contains tests for the Virtual Event Management Platform. The tests are organized into different categories to ensure comprehensive coverage of the application.

## Test Structure

The tests are organized into the following directories:

- **unit/**: Unit tests for individual components
  - **models/**: Tests for Mongoose models
  - **utils/**: Tests for utility functions

- **integration/**: Integration tests for components that interact with each other
  - **controllers/**: Tests for controller functions
  - **middlewares/**: Tests for middleware functions

- **api/**: API tests for testing the REST endpoints

## Setup

The tests use the following tools:

- **Jest**: Test runner and assertion library
- **Supertest**: HTTP testing library for API tests
- **MongoDB Memory Server**: In-memory MongoDB server for testing

## Running Tests

To run all tests:

```bash
npm test
```

To run a specific test file:

```bash
npm test -- tests/unit/models/user.model.test.js
```

To run tests with a specific pattern:

```bash
npm test -- -t "Should create a new user"
```

## Test Environment

The tests use an in-memory MongoDB database to avoid affecting the real database. The setup and teardown of the database is handled in the `setup.js` file.

## Test Helpers

The `testHelpers.js` file contains utility functions for creating test data, such as users and events, and generating JWT tokens for testing.

## Test Coverage

The tests cover the following aspects of the application:

### Models

- User model: Password hashing, JWT token generation, validation
- Event model: Event creation, validation, relationships

### Controllers

- User controller: Registration, login
- Event controller: Event creation, retrieval, update, deletion, registration

### Middlewares

- Auth middleware: JWT verification, role-based authorization
- Error middleware: Error handling, route not found handling

### API Routes

- User routes: Registration, login
- Event routes: Event creation, retrieval, update, deletion, registration

### Utils

- API response: Response formatting
- API error: Error creation and handling
- Async handler: Async function handling
- Email service: Email sending
- Helper functions: Date formatting

## Writing New Tests

When writing new tests, follow these guidelines:

1. Place the test in the appropriate directory based on the type of test
2. Use descriptive test names that explain what is being tested
3. Use the test helpers to create test data
4. Clean up after tests to avoid affecting other tests
5. Mock external dependencies when necessary

## Example Test

```javascript
import User from '../../../src/models/user.model.js';

describe('User Model Tests', () => {
  test('Should hash the password before saving', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'attendee'
    };
    
    const user = new User(userData);
    await user.save();
    
    // Password should be hashed, not plaintext
    expect(user.password).not.toBe('password123');
    
    // Verify it's a bcrypt hash
    expect(user.password).toMatch(/^\$2[aby]\$\d+\$/);
  });
});

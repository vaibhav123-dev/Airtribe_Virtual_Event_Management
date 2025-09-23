# 🎉 Virtual Event Management Platform

This project is a backend system for managing **virtual events**, built with **Node.js**, **Express.js**, and **MongoDB**.  
It provides **user authentication**, **event scheduling**, and **participant management** with secure session handling and email notifications.  

---

## 🚀 Features

- **User Authentication**
  - Register & login with JWT authentication
  - Passwords secured with **bcrypt**
  - Users have roles: **organizer** or **attendee**

- **Event Management**
  - Organizers can create, update, and delete events
  - Each event stores **title, description, date, time, participants**
  - Data stored in **MongoDB**

- **Participant Management**
  - Attendees can register for events
  - Participants stored in event documents
  - Email notifications sent on registration

- **Security**
  - JWT-based route protection
  - Role-based authorization

- **RESTful API**
  - Clean and easy-to-use endpoints
  - JSON responses

---

## 📦 Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB & Mongoose**
- **bcrypt** – password hashing
- **jsonwebtoken (JWT)** – authentication
- **nodemailer** – email notifications
- **dotenv** – environment configuration

---

## 🛠 Project Setup

1. **Clone the repository**

```bash
git clone https://github.com/vaibhav123-dev/Airtribe_Virtual_Event_Management.git
```

2. **Install dependencies**

```bash
npm install
```

3. **Setup MongoDB**

- Use [MongoDB Atlas](https://www.mongodb.com/atlas) or local MongoDB.
- Copy your connection string.

4. **Environment Variables**

Create a `.env` file in the root:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/events
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

⚠️ Use an **App Password** (not your actual email password) when using Gmail SMTP.

5. **Run the server**

```bash
npm start
```

Server runs at: `http://localhost:5000`

---

## 📂 Project Structure

```
virtual-event-platform/
├── server.js              # Entry point
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   └── User.js            # User schema
│   └── Event.js           # Event schema
├── routes/
│   └── authRoutes.js      # Auth routes
│   └── eventRoutes.js     # Event routes
├── controllers/
│   └── authController.js  # Auth logic
│   └── eventController.js # Event logic
├── middlewares/
│   └── authMiddleware.js  # JWT protection
├── utils/
│   └── sendEmail.js       # Nodemailer email sender
├── constants/
│   └── statusCodes.js     # HTTP status codes
├── .env
└── README.md
```

---

## 🔑 API Endpoints

### 👤 User Authentication

#### **Register**
```http
POST /register
```
**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "organizer"
}
```

#### **Login**
```http
POST /login
```
**Body:**
```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "token": "your_jwt_token"
}
```

---

### 📅 Event Management (Organizer Only)

#### **Create Event**
```http
POST /events
Authorization: Bearer <token>
```
**Body:**
```json
{
  "date": "2025-09-21",
  "time": "18:30",
  "description": "Virtual event on technology trends"
}
```

#### **Get All Events**
```http
GET /events
```

#### **Update Event**
```http
PUT /events/:id
Authorization: Bearer <token>
```

#### **Delete Event**
```http
DELETE /events/:id
Authorization: Bearer <token>
```

---

### 🙋 Participant Management

#### **Register for Event**
```http
POST /events/:id/register
Authorization: Bearer <token>
```

- Adds the user to participants array.
- Sends confirmation email.

---

## 📧 Email Notifications

- Implemented with **Nodemailer**
- Function: `sendEmail(user, event)` in `/utils/sendEmail.js`

---

## 🧪 Sample Data in MongoDB

### Users Collection
```json
{
  "_id": "64f99...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "organizer",
  "password": "$2a$10$..."
}
```

### Events Collection
```json
{
  "_id": "64f99...",
  "date": "2025-09-25",
  "time": "18:00",
  "description": "Networking event for developers",
  "participants": ["user1@example.com", "user2@example.com"]
}
```

---

## 🧪 Testing

- Use **Postman** or **Thunder Client**
- Add JWT token in headers for protected routes:
```
Authorization: Bearer <token>
```

---

## 📜 License

Licensed under the **MIT License**.

---

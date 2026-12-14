# EventHive – Event Management & Booking API

EventHive is a RESTful API for managing events and handling event bookings. It allows users to register and log in, organizers to create and manage events, and attendees to book tickets and cancel their bookings.

## Technology Stack

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- Neon Database
- JWT Authentication
- bcrypt Password Hashing
- Zod Validation

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Role-based authorization (`attendee` and `organizer`)
- Create, view, update, and delete events
- Search events by title and description
- Book event tickets
- View personal bookings
- Cancel bookings
- Automatically restore available seats after cancellation
- Input validation and centralized error handling
- PostgreSQL transactions for booking operations
- Database constraints, indexes, and triggers

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/hasan8651/Level2-Assignment-2.git
cd Level2-Assignment-2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

Follow these steps to create the required database tables:

1. Create a new PostgreSQL database using [NeonDB](https://neon.tech/).
2. Open the SQL Editor in your NeonDB dashboard.
3. Open the `schema.sql` file located in the project root directory.
4. Copy the complete SQL code from `schema.sql`.
5. Paste the SQL code into the NeonDB SQL Editor.
6. Execute the SQL statements.

This will create the required tables, constraints, indexes, functions, and triggers.

**Note:** Run `schema.sql` only once when setting up a new, empty database. Do not run it again on a database where the tables already exist.

### 4. Configure environment variables

Create a `.env` file in the project root and add the following variables:

```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your actual configuration.

You can use `.env.example` as a reference when creating your `.env` file.

### 5. Run the development server

```bash
npm run dev
```

The API will run locally at:

`http://localhost:5000`

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Build the project |
| `npm start` | Start the production server |

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for JWT |
| `JWT_EXPIRES_IN` | JWT expiration time (default: 7d) |

## API Documentation

### Base URL

**Local:**

`http://localhost:5000/api/v1`

**Live:**

`https://eventhive-coral-tau.vercel.app/api/v1`

## Authentication

Protected endpoints require a valid JWT token.

Add the token to the `Authorization` header using either of the following formats:

**Format 1: Bearer Token**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Format 2: Direct Token**

```http
Authorization: <JWT_TOKEN>
```

### User Roles

- **Attendee:** Can browse and search events, book tickets, view personal bookings, and cancel their own bookings.
- **Organizer:** Can perform attendee actions except booking their own events. Organizers can also create, update, and delete their own events.

---

## 1. Authentication Endpoints

### 1.1 Register a new user

**Endpoint:** `POST /auth/signup`

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "organizer"
}
```

**Note:** The `role` field is optional. If omitted, the default role is `attendee`. Allowed roles are `attendee` and `organizer`.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "organizer"
  }
}
```

**Error Responses:**

- `400 Bad Request` – Invalid input or validation failure.
- `409 Conflict` – Email already exists.

### 1.2 Login user

**Endpoint:** `POST /auth/login`

**Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "organizer"
    }
  }
}
```

**Error Responses:**

- `400 Bad Request` – Validation failure.
- `401 Unauthorized` – Invalid email or password.

---

## 2. Event Endpoints

### 2.1 Create an event

**Endpoint:** `POST /events`

**Access:** Organizer only

**Headers:** JWT required.

**Request Body:**

```json
{
  "title": "Advanced TypeScript Workshop",
  "description": "A practical TypeScript workshop.",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

**Note:**
- `organizer_id` is taken from the authenticated user's JWT.
- `available_seats` is automatically set equal to `total_seats`.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "Advanced TypeScript Workshop",
    "description": "A practical TypeScript workshop.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 2
  }
}
```

**Error Responses:**

- `400 Bad Request` – Invalid event data.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User is not an organizer.

### 2.2 Get all events

**Endpoint:** `GET /events`

**Access:** Public

**Query Parameter:**

| Parameter | Description |
|---|---|
| `search` | Optional search term for event title and description |

**Example:**

```http
GET /events?search=TypeScript
```

Search uses case-insensitive partial matching.

Without a search parameter, all events are returned, sorted by creation date in descending order.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Advanced TypeScript Workshop",
      "category": "Technology",
      "location": "Dhaka, Bangladesh",
      "total_seats": 100,
      "available_seats": 100,
      "price": "500.00"
    }
  ]
}
```

If no events are found, an empty array is returned.

### 2.3 Get event details

**Endpoint:** `GET /events/:id`

**Access:** Public

**Example:**

```http
GET /events/1
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Advanced TypeScript Workshop",
    "description": "A practical TypeScript workshop.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  }
}
```

**Error Responses:**

- `400 Bad Request` – Invalid event ID.
- `404 Not Found` – Event does not exist.

### 2.4 Update an event

**Endpoint:** `PATCH /events/:id`

**Access:** Event-owning organizer only

**Headers:** JWT required.

**Example:**

```http
PATCH /events/1
```

**Request Body:**

```json
{
  "title": "Updated TypeScript Workshop",
  "total_seats": 120,
  "price": 700
}
```

All fields are optional, but at least one valid field must be provided.

Available fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

**Important:**

- Only the event owner can update the event.
- If `total_seats` is updated, available seats are recalculated based on confirmed bookings.
- Total seats cannot be reduced below the number of tickets already sold.
- A price update affects future bookings, not existing bookings.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Updated TypeScript Workshop",
    "total_seats": 120,
    "available_seats": 120,
    "price": "700.00"
  }
}
```

**Error Responses:**

- `400 Bad Request` – Invalid update data or total seats below tickets sold.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User does not own the event.
- `404 Not Found` – Event does not exist.

### 2.5 Delete an event

**Endpoint:** `DELETE /events/:id`

**Access:** Event-owning organizer only

**Headers:** JWT required.

**Example:**

```http
DELETE /events/1
```

**Business Rule:**

An event cannot be deleted if it has any confirmed bookings. Cancelled bookings are automatically removed when the event is deleted.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error Responses:**

- `400 Bad Request` – Event has confirmed bookings.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User does not own the event.
- `404 Not Found` – Event does not exist.

---

## 3. Booking Endpoints

### 3.1 Book event tickets

**Endpoint:** `POST /bookings`

**Access:** Authenticated users (attendee and organizer)

**Headers:** JWT required.

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules:**

- The event must exist.
- Organizers cannot book their own events.
- The event date must not have passed.
- Requested tickets must be available.
- Total price is calculated by the server.
- Booking creation and available seat updates are handled using a database transaction.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 1,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed"
  }
}
```

**Error Responses:**

- `400 Bad Request` – Invalid booking data, event date has passed, or insufficient available seats.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Organizer attempts to book their own event.
- `404 Not Found` – Event does not exist.

### 3.2 Get personal bookings

**Endpoint:** `GET /bookings`

**Access:** Authenticated users

**Headers:** JWT required.

**Description:**

Returns only the authenticated user's bookings, sorted by creation date in descending order.

Each booking includes its related event information.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event_id": 1,
      "attendee_id": 1,
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "event": {
        "id": 1,
        "title": "Advanced TypeScript Workshop",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka, Bangladesh"
      }
    }
  ]
}
```

If the user has no bookings, an empty array is returned.

**Error Response:**

- `401 Unauthorized` – Missing or invalid token.

### 3.3 Cancel a booking

**Endpoint:** `PATCH /bookings/:id/cancel`

**Access:** Booking owner only

**Headers:** JWT required.

**Example:**

```http
PATCH /bookings/1/cancel
```

No request body is required.

**Business Rules:**

- The booking must exist.
- Only the booking owner can cancel it.
- An already cancelled booking cannot be cancelled again.
- A booking cannot be cancelled after the event date.
- Available seats are restored after successful cancellation.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 1,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled"
  }
}
```

**Error Responses:**

- `400 Bad Request` – Booking cancellation is not allowed after the event date.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User does not own the booking.
- `404 Not Found` – Booking does not exist.
- `409 Conflict` – Booking is already cancelled.

---

## Error Handling

The API uses a consistent error response format.

**Error Response:**

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors may also include an `errors` array containing field-specific messages.

**HTTP Status Codes:**

| Status Code | Description |
|---|---|
| 200 OK | Successful GET, PATCH, and DELETE requests |
| 201 Created | Successful POST request |
| 400 Bad Request | Validation failure or business rule violation |
| 401 Unauthorized | Missing or invalid JWT token |
| 403 Forbidden | Insufficient permissions or ownership violation |
| 404 Not Found | Requested resource does not exist |
| 409 Conflict | Duplicate email or conflicting resource state |
| 500 Internal Server Error | Unexpected server or database error |

Successful responses follow this general format:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

## Database Structure

The project uses three main PostgreSQL tables:

- `users` – Stores user information and roles.
- `events` – Stores event details and seat information.
- `bookings` – Stores ticket booking information.

The `schema.sql` file contains the complete database structure, including:

- Table definitions
- Primary and foreign keys
- Unique and check constraints
- Indexes
- Updated timestamp functions and triggers
- Event deletion protection for confirmed bookings

## Deployment

- **Platform:** Vercel
- **Database:** Neon PostgreSQL
- **Live API URL:** [EventHive Live API](https://eventhive-coral-tau.vercel.app)

## Interview Video

**Topics:** JWT Authentication and Role-Based Authorization

[Watch the Interview Video](https://www.youtube.com/watch?v=7HuTkGDz5v0)

## Author

Developed as part of the EventHive Assignment 2 project.
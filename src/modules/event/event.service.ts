
import z from "zod";
import { pool } from "../../config/db";
import { AppError } from "../../utils/app-error";
import { updateEventValidationSchema } from "./event.validation";

interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export const createEvent = async (
  payload: CreateEventData,
  organizerId: number
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId
    ]
  );

  return result.rows[0];
};



export const getAllEvents = async (search?: string) => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;

    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};


export const getSingleEvent = async (eventId: number) => {
  const result = await pool.query(
    `SELECT
      events.*,
      users.id AS organizer_user_id,
      users.name AS organizer_name,
      users.email AS organizer_email
     FROM events
     INNER JOIN users
     ON events.organizer_id = users.id
     WHERE events.id = $1`,
    [eventId]
  );

  if (result.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  const event = result.rows[0];

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    organizer: {
      id: event.organizer_user_id,
      name: event.organizer_name,
      email: event.organizer_email
    },
    created_at: event.created_at,
    updated_at: event.updated_at
  };
};



type UpdateEventData = z.infer<typeof updateEventValidationSchema>;

export const updateEvent = async (
  eventId: number,
  organizerId: number,
  payload: UpdateEventData
) => {
  const eventResult = await pool.query(
    "SELECT * FROM events WHERE id = $1",
    [eventId]
  );

  if (eventResult.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  const event = eventResult.rows[0];

  if (event.organizer_id !== organizerId) {
    throw new AppError("Forbidden", 403);
  }

  let availableSeats = event.available_seats;

  if (payload.total_seats !== undefined) {
    const bookingResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );

    const soldSeats = Number(bookingResult.rows[0].sold);

    availableSeats = payload.total_seats - soldSeats;

    if (availableSeats < 0) {
      throw new AppError(
        "Total seats cannot be less than booked seats",
        400
      );
    }
  }

  const fields = Object.keys(payload) as (keyof UpdateEventData)[];

  const values: unknown[] = [];
  const setClauses: string[] = [];

  fields.forEach((field) => {
    values.push(payload[field]);
    setClauses.push(`${field} = $${values.length}`);
  });

  if (payload.total_seats !== undefined) {
    values.push(availableSeats);
    setClauses.push(`available_seats = $${values.length}`);
  }

  values.push(eventId);
  const idPosition = values.length;

  const result = await pool.query(
    `UPDATE events
     SET ${setClauses.join(", ")}
     WHERE id = $${idPosition}
     RETURNING *`,
    values
  );

  return result.rows[0];
};


export const deleteEvent = async (
  eventId: number,
  organizerId: number
): Promise<void> => {
  const eventResult = await pool.query(
    "SELECT id, organizer_id FROM events WHERE id = $1",
    [eventId]
  );

  if (eventResult.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  const event = eventResult.rows[0];

  if (event.organizer_id !== organizerId) {
    throw new AppError("Forbidden", 403);
  }

  const bookingResult = await pool.query(
    `SELECT id
     FROM bookings
     WHERE event_id = $1
     AND status = 'confirmed'
     LIMIT 1`,
    [eventId]
  );

  if (bookingResult.rows.length > 0) {
    throw new AppError(
      "Cannot delete event with confirmed bookings",
      400
    );
  }

  await pool.query(
    "DELETE FROM events WHERE id = $1",
    [eventId]
  );
};
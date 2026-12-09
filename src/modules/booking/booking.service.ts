import { pool } from "../../config/db";
import { AppError } from "../../utils/app-error";

interface CreateBookingData {
  event_id: number;
  tickets_booked: number;
}

export const createBooking = async (
  payload: CreateBookingData,
  attendeeId: number
) => {
  const { event_id, tickets_booked } = payload;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendeeId) {
      throw new AppError("You cannot book your own event", 403);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Cannot book a past event", 400);
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError("Not enough seats available", 400);
    }

    const totalPrice = Number(event.price) * tickets_booked;

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [tickets_booked, event_id]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
  `SELECT
  bookings.id,
  json_build_object(
    'id', events.id,
    'title', events.title,
    'date', events.date,
    'location', events.location
  ) AS event,
  bookings.tickets_booked,
  bookings.total_price,
  bookings.status,
  bookings.created_at
FROM bookings
INNER JOIN events
  ON bookings.event_id = events.id
WHERE bookings.attendee_id = $1
ORDER BY bookings.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};


export const cancelBooking = async (
  bookingId: number,
  attendeeId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendeeId) {
      throw new AppError("Forbidden", 403);
    }

    if (booking.status === "cancelled") {
      throw new AppError("Booking already cancelled", 409);
    }

    const eventResult = await client.query(
      `SELECT date
       FROM events
       WHERE id = $1`,
      [booking.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    if (new Date(eventResult.rows[0].date).getTime() <= Date.now()) {
      throw new AppError("Cannot cancel booking after event date", 400);
    }

    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
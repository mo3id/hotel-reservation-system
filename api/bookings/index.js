import { rooms } from "../_data/rooms.js";
import { requireUser } from "../_lib/auth.js";
import {
  handleError,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { readData, writeData } from "../_lib/store.js";
import {
  nextId,
  nightsBetween,
  requireDate,
  todayIso,
} from "../_lib/validation.js";

const ACTIVE = new Set(["pending", "confirmed"]);
const MAX_NIGHTS = 60;

function overlaps(aIn, aOut, bIn, bOut) {
  return aIn < bOut && bIn < aOut;
}

function withRoom(booking) {
  return { ...booking, room: rooms.find((r) => r.id === booking.roomId) || null };
}

export default async function handler(req, res) {
  try {
    if (req.method !== "GET" && req.method !== "POST") {
      return methodNotAllowed(res, ["GET", "POST"]);
    }

    const record = await readData();
    const user = requireUser(req, record.users || []);
    const bookings = record.bookings || [];

    if (req.method === "GET") {
      const mine = bookings
        .filter((b) => b.userId === user.id)
        .sort((a, b) => String(b.checkInDate).localeCompare(String(a.checkInDate)))
        .map(withRoom);

      sendJson(res, 200, { bookings: mine });
      return;
    }

    const body = await readJsonBody(req);
    const roomId = Number.parseInt(body.roomId, 10);
    const room = rooms.find((r) => r.id === roomId);

    if (!room) {
      sendJson(res, 404, { error: "Room not found" });
      return;
    }
    if (!room.isAvailable) {
      sendJson(res, 409, { error: "This room is not available for booking" });
      return;
    }

    const checkInDate = requireDate(body.checkInDate, "Check-in date");
    const checkOutDate = requireDate(body.checkOutDate, "Check-out date");
    const nights = nightsBetween(checkInDate, checkOutDate);

    if (checkInDate < todayIso()) {
      sendJson(res, 400, { error: "Check-in cannot be in the past" });
      return;
    }
    if (nights < 1) {
      sendJson(res, 400, { error: "Check-out must be at least one night later" });
      return;
    }
    if (nights > MAX_NIGHTS) {
      sendJson(res, 400, { error: `Stays are limited to ${MAX_NIGHTS} nights` });
      return;
    }

    const clash = bookings.some(
      (b) =>
        b.roomId === roomId &&
        ACTIVE.has(b.status) &&
        overlaps(checkInDate, checkOutDate, b.checkInDate, b.checkOutDate)
    );
    if (clash) {
      sendJson(res, 409, {
        error: "Those dates are already taken for this room",
      });
      return;
    }

    const booking = {
      id: nextId(bookings),
      userId: user.id,
      roomId,
      checkInDate,
      checkOutDate,
      nights,
      totalPrice: nights * room.pricePerNight,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await writeData({ ...record, bookings: [...bookings, booking] });

    sendJson(res, 201, { booking: withRoom(booking) });
  } catch (error) {
    handleError(res, error);
  }
}

import { rooms } from "../../_data/rooms.js";
import { requireUser } from "../../_lib/auth.js";
import { handleError, methodNotAllowed, sendJson } from "../../_lib/http.js";
import { readData, writeData } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "PATCH") {
    return methodNotAllowed(res, ["POST", "PATCH"]);
  }

  try {
    const record = await readData();
    const user = requireUser(req, record.users || []);
    const bookingId = Number.parseInt(req.query?.id, 10);
    const bookings = record.bookings || [];

    const booking = bookings.find(
      (b) => b.id === bookingId && b.userId === user.id
    );

    if (!booking) {
      sendJson(res, 404, { error: "Booking not found" });
      return;
    }
    if (booking.status === "canceled") {
      sendJson(res, 200, { booking: { ...booking, room: rooms.find((r) => r.id === booking.roomId) || null } });
      return;
    }

    booking.status = "canceled";
    booking.canceledAt = new Date().toISOString();

    await writeData({ ...record, bookings });

    sendJson(res, 200, {
      booking: { ...booking, room: rooms.find((r) => r.id === booking.roomId) || null },
    });
  } catch (error) {
    handleError(res, error);
  }
}

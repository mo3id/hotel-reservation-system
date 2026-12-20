import { rooms } from "../_data/rooms.js";
import { handleError, methodNotAllowed, sendJson } from "../_lib/http.js";

export default function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const id = Number.parseInt(req.query?.id, 10);
    const room = rooms.find((r) => r.id === id);

    if (!room) {
      sendJson(res, 404, { error: "Room not found" });
      return;
    }

    sendJson(res, 200, { room });
  } catch (error) {
    handleError(res, error);
  }
}

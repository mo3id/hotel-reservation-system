import { rooms, roomTypes } from "../_data/rooms.js";
import { handleError, methodNotAllowed, sendJson } from "../_lib/http.js";

const SORTS = {
  priceLow: (a, b) => a.pricePerNight - b.pricePerNight,
  priceHigh: (a, b) => b.pricePerNight - a.pricePerNight,
};

function numberParam(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const query = req.query || {};
    const page = Math.max(1, numberParam(query.page, 1));
    const limit = Math.min(48, Math.max(1, numberParam(query.limit, 6)));
    const type = typeof query.type === "string" ? query.type : "All";
    const min = numberParam(query.min, 0);
    const max = numberParam(query.max, Number.MAX_SAFE_INTEGER);
    const sort = typeof query.sort === "string" ? query.sort : "priceLow";

    const matched = rooms
      .filter((room) => (type === "All" ? true : room.type === type))
      .filter((room) => room.pricePerNight >= min && room.pricePerNight <= max)
      .sort(SORTS[sort] || SORTS.priceLow);

    const start = (page - 1) * limit;

    sendJson(res, 200, {
      rooms: matched.slice(start, start + limit),
      totalCount: matched.length,
      totalPages: Math.max(1, Math.ceil(matched.length / limit)),
      page,
      limit,
      types: ["All", ...roomTypes],
      priceBounds: {
        min: Math.min(...rooms.map((r) => r.pricePerNight)),
        max: Math.max(...rooms.map((r) => r.pricePerNight)),
      },
    });
  } catch (error) {
    handleError(res, error);
  }
}

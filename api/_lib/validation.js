import { HttpError } from "./http.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function requireString(value, field, { min = 1, max = 200 } = {}) {
  if (typeof value !== "string") throw new HttpError(400, `${field} is required`);
  const trimmed = value.trim();
  if (trimmed.length < min) throw new HttpError(400, `${field} is required`);
  if (trimmed.length > max) throw new HttpError(400, `${field} is too long`);
  return trimmed;
}

export function requireEmail(value) {
  const email = requireString(value, "Email", { max: 254 }).toLowerCase();
  if (!EMAIL.test(email)) throw new HttpError(400, "Enter a valid email address");
  return email;
}

export function requirePassword(value) {
  if (typeof value !== "string" || value.length < 6) {
    throw new HttpError(400, "Password must be at least 6 characters");
  }
  if (value.length > 128) throw new HttpError(400, "Password is too long");
  return value;
}

export function requireDate(value, field) {
  if (typeof value !== "string" || !ISO_DATE.test(value)) {
    throw new HttpError(400, `${field} must be a date in YYYY-MM-DD format`);
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) throw new HttpError(400, `${field} is not a real date`);
  return value;
}

export function nightsBetween(checkIn, checkOut) {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function nextId(rows) {
  return rows.reduce((max, row) => (typeof row.id === "number" && row.id > max ? row.id : max), 0) + 1;
}

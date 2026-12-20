import type {
  AuthResponse,
  Booking,
  BookingRequest,
  Room,
  RoomListResponse,
} from "@/types/types";

const TOKEN_KEY = "stayease.token";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...((init.headers as Record<string, string>) ?? {}),
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body) headers["Content-Type"] = "application/json";

  const res = await fetch(`/api${path}`, { ...init, headers });
  const raw = await res.text();

  let payload: unknown = null;
  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new ApiError(res.status, message);
  }

  return payload as T;
}

export interface RoomQuery {
  page?: number;
  limit?: number;
  type?: string;
  min?: number;
  max?: number;
  sort?: string;
}

export const api = {
  rooms: (query: RoomQuery = {}) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== "") params.set(key, String(value));
    });
    const suffix = params.toString();
    return request<RoomListResponse>(`/rooms${suffix ? `?${suffix}` : ""}`);
  },

  room: (id: string | number) =>
    request<{ room: Room }>(`/rooms/${id}`).then((data) => data.room),

  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  bookings: () =>
    request<{ bookings: Booking[] }>("/bookings").then((data) => data.bookings),

  createBooking: (payload: BookingRequest) =>
    request<{ booking: Booking }>("/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((data) => data.booking),

  cancelBooking: (id: number) =>
    request<{ booking: Booking }>(`/bookings/${id}/cancel`, {
      method: "POST",
    }).then((data) => data.booking),
};

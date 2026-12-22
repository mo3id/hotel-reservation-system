export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface Room {
  id: number;
  roomNumber: number;
  title: string;
  type: string;
  hotelName: string;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  isAvailable: boolean;
  image: string;
  description: string;
}

export interface RoomListResponse {
  rooms: Room[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
  types: string[];
  priceBounds: { min: number; max: number };
}

export interface Booking {
  id: number;
  userId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  nights?: number;
  totalPrice: number;
  status: string;
  room?: Room | null;
}

export interface BookingRequest {
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
}

export interface Filters {
  roomType: string;
  priceRange: [number, number];
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface SignupValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

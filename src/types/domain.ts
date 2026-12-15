export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  token_type: string;
  user: AuthUser;
}

export interface City {
  id: number;
  name: string;
}

export interface Accommodation {
  id: number;
  name: string;
}

export interface RoomType {
  id: number;
  name: string;
  accommodations: Accommodation[];
}

export interface CatalogsResponse {
  cities: City[];
  room_types: RoomType[];
}

export interface HotelRoom {
  id: number;
  hotel_id: number;
  quantity: number;
  room_type: { id: number; name: string };
  accommodation: { id: number; name: string };
}

export interface Hotel {
  id: number;
  name: string;
  address: string;
  nit: string;
  city: City;
  max_rooms: number;
  assigned_rooms: number;
  available_rooms: number;
  rooms?: HotelRoom[];
  created_at?: string;
  updated_at?: string;
}

export interface ApiValidationErrors {
  message: string;
  errors?: Record<string, string[]>;
}

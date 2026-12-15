import { httpClient } from "./httpClient";
import type { Hotel } from "../types/domain";

export interface HotelPayload {
  name: string;
  address: string;
  city_id: number;
  nit: string;
  max_rooms: number;
}

export async function fetchHotels(search?: string): Promise<Hotel[]> {
  const params = search && search.trim() !== "" ? { search: search.trim() } : undefined;
  const response = await httpClient.get<{ data: Hotel[] }>("/hotels", { params });
  return response.data.data;
}

export async function fetchHotelById(hotelId: number): Promise<Hotel> {
  const response = await httpClient.get<{ data: Hotel }>(`/hotels/${hotelId}`);
  return response.data.data;
}

export async function createHotel(payload: HotelPayload): Promise<Hotel> {
  const response = await httpClient.post<{ data: Hotel }>("/hotels", payload);
  return response.data.data;
}

export async function updateHotel(hotelId: number, payload: HotelPayload): Promise<Hotel> {
  const response = await httpClient.put<{ data: Hotel }>(`/hotels/${hotelId}`, payload);
  return response.data.data;
}

export async function deleteHotel(hotelId: number): Promise<void> {
  await httpClient.delete(`/hotels/${hotelId}`);
}

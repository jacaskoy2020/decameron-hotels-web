import { httpClient } from "./httpClient";
import type { HotelRoom } from "../types/domain";

export interface HotelRoomPayload {
  room_type_id: number;
  accommodation_id: number;
  quantity: number;
}

export interface RoomCapacityMeta {
  max_rooms: number;
  assigned_rooms: number;
  available_rooms: number;
}

export interface HotelRoomMutationResponse {
  data: HotelRoom;
  meta: RoomCapacityMeta;
}

export async function createHotelRoom(
  hotelId: number,
  payload: HotelRoomPayload
): Promise<HotelRoomMutationResponse> {
  const response = await httpClient.post<HotelRoomMutationResponse>(
    `/hotels/${hotelId}/rooms`,
    payload
  );
  return response.data;
}

export async function updateHotelRoom(
  hotelId: number,
  roomId: number,
  payload: HotelRoomPayload
): Promise<HotelRoomMutationResponse> {
  const response = await httpClient.put<HotelRoomMutationResponse>(
    `/hotels/${hotelId}/rooms/${roomId}`,
    payload
  );
  return response.data;
}

export async function deleteHotelRoom(hotelId: number, roomId: number): Promise<void> {
  await httpClient.delete(`/hotels/${hotelId}/rooms/${roomId}`);
}

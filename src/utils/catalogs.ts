import type { Accommodation, RoomType } from "../types/domain";

export function getAllowedAccommodations(
  roomTypes: RoomType[],
  roomTypeId: number | null | undefined
): Accommodation[] {
  if (!roomTypeId) {
    return [];
  }
  const found = roomTypes.find((type) => type.id === roomTypeId);
  return found ? found.accommodations : [];
}

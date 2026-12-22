import { useQuery } from "@tanstack/react-query";
import { api, type RoomQuery } from "@/lib/api";

export const useRooms = (query: RoomQuery) => {
  return useQuery({
    queryKey: ["rooms", query],
    queryFn: () => api.rooms(query),
    placeholderData: (previousData) => previousData,
  });
};

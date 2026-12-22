import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useRoom = (id: string) => {
  return useQuery({
    queryKey: ["room", id],
    queryFn: () => api.room(id),
    enabled: Boolean(id),
  });
};

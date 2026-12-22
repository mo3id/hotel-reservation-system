import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { RegisterData } from "@/types/types";

export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterData) =>
      api.register(data.name, data.email, data.password),
  });
};

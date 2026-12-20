import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { LoginData } from "@/types/types";

export const useLogin = () => {
  return useMutation({
    mutationFn: (data: LoginData) => api.login(data.email, data.password),
  });
};

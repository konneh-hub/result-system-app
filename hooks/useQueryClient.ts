import { useQueryClient as useRqClient } from "@tanstack/react-query";

export function useQueryClient() {
  return useRqClient();
}

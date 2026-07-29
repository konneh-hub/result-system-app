export type ApiResponse<T> = {
  data: T;
  success: boolean;
  message?: string;
};

export type QueryParams = Record<string, string | undefined>;

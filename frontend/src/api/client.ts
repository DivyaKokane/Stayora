import type { ApiResponse } from "@/types";

export const API_CONFIG = {
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API !== "false",
  baseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1",
};

export function createApiResponse<T>(
  data: T,
  message?: string,
  total?: number
): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    meta: {
      ...(typeof total === "number" ? { total } : {}),
      timestamp: new Date().toISOString(),
    },
  };
}

export async function simulateLatency(ms = 120): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Future Express REST transport helper.
 * UI components call methods in `stayoraApi.ts`, never `fetch` directly.
 */
export async function expressRequest<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Request failed");
    throw new Error(errorText || `HTTP ${response.status}`);
  }

  return (await response.json()) as ApiResponse<T>;
}

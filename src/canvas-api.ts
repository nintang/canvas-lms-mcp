export class CanvasApiError extends Error {
  constructor(
    public status: number,
    public body: string,
    public path: string,
  ) {
    const messages: Record<number, string> = {
      401: "Invalid or expired Canvas API token. Generate a new one in Canvas: Settings > New Access Token.",
      403: "Access forbidden — check your token permissions.",
      404: `Resource not found: ${path}`,
      422: "Invalid request parameters.",
      429: "Rate limited by Canvas — please retry in a moment.",
    };
    super(messages[status] ?? `Canvas API error ${status}: ${body}`);
  }
}

export class CanvasApi {
  private baseUrl: string;
  private token: string;

  constructor(school: string, token: string) {
    this.baseUrl = `https://${school}.instructure.com/api/v1`;
    this.token = token;
  }

  async fetch<T = unknown>(
    path: string,
    options?: {
      method?: string;
      params?: Record<string, string | string[]>;
      body?: unknown;
    },
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (options?.params) {
      for (const [key, value] of Object.entries(options.params)) {
        if (Array.isArray(value)) {
          for (const v of value) {
            url.searchParams.append(key, v);
          }
        } else {
          url.searchParams.append(key, value);
        }
      }
    }

    const response = await fetch(url.toString(), {
      method: options?.method ?? "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new CanvasApiError(response.status, errorBody, path);
    }

    return response.json() as Promise<T>;
  }
}

export function toolHandler<T>(
  fn: () => Promise<T>,
): Promise<{
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}> {
  return fn()
    .then((data) => ({
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      structuredContent: (
        Array.isArray(data) ? { items: data } : data
      ) as Record<string, unknown>,
    }))
    .catch((error) => ({
      content: [
        {
          type: "text" as const,
          text:
            error instanceof CanvasApiError
              ? error.message
              : `Error: ${String(error)}`,
        },
      ],
      isError: true,
    }));
}

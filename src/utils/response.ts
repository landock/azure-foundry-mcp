export interface ToolResponse {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

export const textResponse = (msg: string, isError = false): ToolResponse => ({
  content: [{ type: "text", text: msg }],
  ...(isError ? { isError: true } : {}),
});

export const jsonResponse = (payload: unknown, isError = false): ToolResponse => ({
  content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

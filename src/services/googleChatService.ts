import { z } from 'zod';
import { EXTERNAL_ENDPOINTS } from '../shared/constants';

const ChatSpaceSchema = z.object({
  name: z.string(),
  displayName: z.string().optional(),
  type: z.string().optional(),
});

const SpacesResponseSchema = z.object({
  spaces: z.array(ChatSpaceSchema).optional(),
});

/**
 * Google Chat Space summary returned by the Spaces REST API.
 */
export type ChatSpace = z.infer<typeof ChatSpaceSchema>;

/**
 * Lists Google Chat spaces accessible to the authenticated user.
 */
export async function listGoogleChatSpaces(accessToken: string): Promise<ChatSpace[]> {
  const res = await fetch(`${EXTERNAL_ENDPOINTS.GOOGLE_CHAT_BASE}/spaces`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to list Google Chat spaces: ${errText}`);
  }
  const parsed = SpacesResponseSchema.parse(await res.json());
  return parsed.spaces ?? [];
}

/**
 * Sends a text alert message to a Google Chat space using the user's OAuth token.
 */
export async function sendGoogleChatMessage(
  accessToken: string,
  spaceName: string,
  text: string,
): Promise<void> {
  const res = await fetch(`${EXTERNAL_ENDPOINTS.GOOGLE_CHAT_BASE}/${spaceName}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ text }),
  });
  if (res.ok) return;
  const errText = await res.text();
  throw new Error(`Failed to send Google Chat message: ${errText}`);
}

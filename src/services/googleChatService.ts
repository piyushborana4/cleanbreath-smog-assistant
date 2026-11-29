export interface ChatSpace {
  name: string;
  displayName?: string;
  type?: string;
}

/**
 * Lists Google Chat spaces accessible to the authenticated user.
 */
export async function listGoogleChatSpaces(accessToken: string): Promise<ChatSpace[]> {
  const res = await fetch('https://chat.googleapis.com/v1/spaces', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to list Google Chat spaces: ${errText}`);
  }
  const data = (await res.json()) as { spaces?: ChatSpace[] };
  return data.spaces ?? [];
}

/**
 * Sends a message to a Google Chat space.
 */
export async function sendGoogleChatMessage(
  accessToken: string,
  spaceName: string,
  text: string,
): Promise<void> {
  const res = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to send Google Chat message: ${errText}`);
  }
}

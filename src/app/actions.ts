'use server';

import { generateAvatar, type GenerateAvatarInput } from '@/ai/flows/generate-avatar';

export async function handleGenerateAvatar(input: GenerateAvatarInput): Promise<{ avatarDataUri: string } | { error: string }> {
  try {
    const result = await generateAvatar(input);
    if (!result.avatarDataUri) {
      return { error: 'Failed to generate avatar. The AI did not return an image.' };
    }
    return { avatarDataUri: result.avatarDataUri };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `An error occurred during avatar generation: ${errorMessage}` };
  }
}

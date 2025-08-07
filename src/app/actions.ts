'use server';

import { generateAvatar } from '@/ai/flows/generate-avatar';
import { generateAvatarGrid } from '@/ai/flows/generate-avatar-grid';

export async function handleGenerateAvatar(): Promise<{ avatarDataUri: string } | { error: string }> {
  try {
    const result = await generateAvatar();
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

export async function handleGenerateAvatarGrid(): Promise<{ avatarDataUris: string[] } | { error: string }> {
    try {
      const result = await generateAvatarGrid();
      if (!result.avatarDataUris || result.avatarDataUris.length === 0) {
        return { error: 'Failed to generate avatar grid.' };
      }
      return { avatarDataUris: result.avatarDataUris };
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      return { error: `An error occurred during avatar grid generation: ${errorMessage}` };
    }
  }

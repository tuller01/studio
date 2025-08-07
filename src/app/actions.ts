'use server';

import { generateAvatar } from '@/ai/flows/generate-avatar';
import { generateAvatarCollage } from '@/ai/flows/generate-avatar-collage';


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

export async function handleGenerateAvatarCollage(): Promise<{ collageDataUri: string } | { error: string }> {
    try {
      const result = await generateAvatarCollage();
      if (!result.collageDataUri) {
        return { error: 'Failed to generate collage.' };
      }
      return { collageDataUri: result.collageDataUri };
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      return { error: `An error occurred during collage generation: ${errorMessage}` };
    }
  }

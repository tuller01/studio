// src/ai/flows/generate-avatar.ts
'use server';
/**
 * @fileOverview A flow to generate a unique avatar based on a random style.
 *
 * - generateAvatar - A function that generates the avatar.
 * - GenerateAvatarOutput - The return type for the generateAvatar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAvatarOutputSchema = z.object({
  avatarDataUri: z.string().describe('The generated avatar as a data URI.'),
});
export type GenerateAvatarOutput = z.infer<typeof GenerateAvatarOutputSchema>;

export async function generateAvatar(): Promise<GenerateAvatarOutput> {
  return generateAvatarFlow();
}

const styles = ['Cartoon', 'Realistic', 'Abstract', 'Pixel Art', 'Fantasy', 'Cyberpunk', 'Steampunk', 'Vintage', 'Minimalist', 'Watercolor'];

const generateAvatarFlow = ai.defineFlow(
  {
    name: 'generateAvatarFlow',
    outputSchema: GenerateAvatarOutputSchema,
  },
  async () => {
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a unique, high-quality avatar in a ${randomStyle} style.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media || !media.url) {
      throw new Error('Could not generate avatar.');
    }

    return {avatarDataUri: media.url};
  }
);

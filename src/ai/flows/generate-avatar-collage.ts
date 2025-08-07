'use server';
/**
 * @fileOverview A flow to generate a collage of unique avatars.
 *
 * - generateAvatarCollage - A function that generates a collage of avatars.
 * - GenerateAvatarCollageOutput - The return type for the generateAvatarCollage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAvatarCollageOutputSchema = z.object({
    collageDataUri: z.string().describe('The generated collage as a data URI.'),
});
export type GenerateAvatarCollageOutput = z.infer<typeof GenerateAvatarCollageOutputSchema>;

export async function generateAvatarCollage(): Promise<GenerateAvatarCollageOutput> {
  return generateAvatarCollageFlow();
}

const generateAvatarCollageFlow = ai.defineFlow(
  {
    name: 'generateAvatarCollageFlow',
    outputSchema: GenerateAvatarCollageOutputSchema,
  },
  async () => {
    
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a seamless, tileable image that is a collage of many small, unique, high-quality avatars in various random styles. The avatars should be small icons. The overall image should look like a repeating pattern.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media || !media.url) {
      throw new Error('Could not generate avatar collage.');
    }

    return {collageDataUri: media.url};
  }
);

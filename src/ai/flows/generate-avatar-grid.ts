'use server';
/**
 * @fileOverview A flow to generate a grid of unique avatars.
 *
 * - generateAvatarGrid - A function that generates a grid of avatars.
 * - GenerateAvatarGridOutput - The return type for the generateAvatarGrid function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAvatarGridOutputSchema = z.object({
  avatarDataUris: z.array(z.string()).describe('A list of generated avatar as data URIs.'),
});
export type GenerateAvatarGridOutput = z.infer<typeof GenerateAvatarGridOutputSchema>;

export async function generateAvatarGrid(): Promise<GenerateAvatarGridOutput> {
  return generateAvatarGridFlow();
}

const styles = ['Cartoon', 'Realistic', 'Abstract', 'Pixel Art', 'Fantasy', 'Cyberpunk', 'Steampunk', 'Vintage', 'Minimalist', 'Watercolor'];
const GRID_SIZE = 16;

const generateAvatarGridFlow = ai.defineFlow(
  {
    name: 'generateAvatarGridFlow',
    outputSchema: GenerateAvatarGridOutputSchema,
  },
  async () => {

    const promises = Array.from({ length: GRID_SIZE }).map(() => {
        const randomStyle = styles[Math.floor(Math.random() * styles.length)];
        return ai.generate({
            model: 'googleai/gemini-2.0-flash-preview-image-generation',
            prompt: `Generate a unique, high-quality avatar in a ${randomStyle} style. The avatar should be a small icon.`,
            config: {
              responseModalities: ['TEXT', 'IMAGE'],
            },
          });
    });

    const results = await Promise.all(promises);
    
    const avatarDataUris = results.map(result => {
        if (!result.media || !result.media.url) {
            // In a real app, you might want more robust error handling
            console.error('An avatar generation failed.');
            return ''; 
        }
        return result.media.url;
    }).filter(url => url !== '');

    if (avatarDataUris.length === 0) {
        throw new Error('Could not generate any avatars for the grid.');
    }

    return { avatarDataUris };
  }
);

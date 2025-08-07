// src/ai/flows/generate-avatar.ts
'use server';
/**
 * @fileOverview A flow to generate a unique avatar based on a style prompt and basic settings.
 *
 * - generateAvatar - A function that generates the avatar.
 * - GenerateAvatarInput - The input type for the generateAvatar function.
 * - GenerateAvatarOutput - The return type for the generateAvatar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAvatarInputSchema = z.object({
  stylePrompt: z.string().describe('The style of the avatar (e.g., Cartoon, Realistic, Abstract).'),
  settings: z.record(z.string(), z.number()).optional().describe('Basic settings to influence avatar generation.'),
});
export type GenerateAvatarInput = z.infer<typeof GenerateAvatarInputSchema>;

const GenerateAvatarOutputSchema = z.object({
  avatarDataUri: z.string().describe('The generated avatar as a data URI.'),
});
export type GenerateAvatarOutput = z.infer<typeof GenerateAvatarOutputSchema>;

export async function generateAvatar(input: GenerateAvatarInput): Promise<GenerateAvatarOutput> {
  return generateAvatarFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAvatarPrompt',
  input: {schema: GenerateAvatarInputSchema},
  output: {schema: GenerateAvatarOutputSchema},
  prompt: `Generate a unique avatar in the style of {{{stylePrompt}}}. 

Include the following settings when generating the avatar:

{{#each settings}}
  {{@key}}: {{@value}}
{{/each}}

Ensure the generated avatar is a high-quality PNG image.`, 
});

const generateAvatarFlow = ai.defineFlow(
  {
    name: 'generateAvatarFlow',
    inputSchema: GenerateAvatarInputSchema,
    outputSchema: GenerateAvatarOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: input.stylePrompt + (input.settings ? JSON.stringify(input.settings) : ''),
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

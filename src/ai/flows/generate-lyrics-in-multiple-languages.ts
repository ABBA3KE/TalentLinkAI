'use server';
/**
 * @fileOverview AI lyrics generator in multiple languages.
 *
 * - generateLyrics - A function that generates lyrics in multiple languages based on theme, mood, and style.
 * - GenerateLyricsInput - The input type for the generateLyrics function.
 * - GenerateLyricsOutput - The return type for the generateLyrics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsInputSchema = z.object({
  theme: z.string().describe('The theme of the song lyrics.'),
  mood: z.string().describe('The mood of the song lyrics.'),
  style: z.string().describe('The style of the song lyrics, e.g., Romantic, Street Vibes, Conscious, Party, Soulful.'),
  language: z.enum(['English', 'Hausa', 'Yoruba', 'Igbo']).describe('The language for the lyrics to be generated in.'),
});
export type GenerateLyricsInput = z.infer<typeof GenerateLyricsInputSchema>;

const GenerateLyricsOutputSchema = z.object({
  lyrics: z.string().describe('The AI-generated lyrics.'),
});
export type GenerateLyricsOutput = z.infer<typeof GenerateLyricsOutputSchema>;

export async function generateLyrics(input: GenerateLyricsInput): Promise<GenerateLyricsOutput> {
  return generateLyricsFlow(input);
}

const lyricsPrompt = ai.definePrompt({
  name: 'lyricsPrompt',
  input: {schema: GenerateLyricsInputSchema},
  output: {schema: GenerateLyricsOutputSchema},
  prompt: `You are an AI songwriter specializing in generating lyrics based on a theme, mood, and style in different languages.

Please generate song lyrics in the following language: {{{language}}}.

The theme for the lyrics is: {{{theme}}}.
The mood of the lyrics should be: {{{mood}}}.
The style of the lyrics should be: {{{style}}}.

Lyrics:`,
});

const generateLyricsFlow = ai.defineFlow(
  {
    name: 'generateLyricsFlow',
    inputSchema: GenerateLyricsInputSchema,
    outputSchema: GenerateLyricsOutputSchema,
  },
  async input => {
    const {output} = await lyricsPrompt(input);
    return output!;
  }
);

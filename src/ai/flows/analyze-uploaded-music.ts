'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing uploaded music.
 *
 * - analyzeUploadedMusic -  The function that initiates the music analysis process.
 * - AnalyzeUploadedMusicInput - The input type for the analyzeUploadedMusic function.
 * - AnalyzeUploadedMusicOutput - The return type for the analyzeUploadedMusic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUploadedMusicInputSchema = z.object({
  musicDataUri: z
    .string()
    .describe(
      "The music file as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeUploadedMusicInput = z.infer<typeof AnalyzeUploadedMusicInputSchema>;

const AnalyzeUploadedMusicOutputSchema = z.object({
  detectedLanguages: z.array(z.string()).describe('The languages detected in the music.'),
  tempo: z.number().describe('The tempo of the music in BPM.'),
  mood: z.string().describe('The overall mood of the music (e.g., Happy, Sad, Energetic).'),
  predictedGenre: z.string().describe('The predicted genre of the music.'),
  aiScore: z.number().describe('An AI-generated score or grade for the music.'),
  transcribedLyrics: z.string().describe('The transcribed lyrics of the song.'),
});
export type AnalyzeUploadedMusicOutput = z.infer<typeof AnalyzeUploadedMusicOutputSchema>;

export async function analyzeUploadedMusic(
  input: AnalyzeUploadedMusicInput
): Promise<AnalyzeUploadedMusicOutput> {
  return analyzeUploadedMusicFlow(input);
}

const analyzeUploadedMusicPrompt = ai.definePrompt({
  name: 'analyzeUploadedMusicPrompt',
  input: {schema: AnalyzeUploadedMusicInputSchema},
  output: {schema: AnalyzeUploadedMusicOutputSchema},
  prompt: `You are an AI music analyst. Analyze the provided song and extract the following information:\n\n- Detected Language(s): Identify all languages present in the song.\n- Tempo (BPM): Determine the tempo of the song in beats per minute.\n- Mood: Determine the overall mood of the song. Examples: Happy, Calm, Energetic.\n- Predicted Genre: Determine the Genre of the song. Examples: Afrobeat, Hip-Hop, R\\&B, Fuji.\n- AI Score: Provide an AI-generated score (0-100) for the song based on its overall quality and appeal.\n- Transcribed Lyrics: Transcribe the lyrics of the song.\n\nHere is the song:\n\n{{media url=musicDataUri}}`,
});

const analyzeUploadedMusicFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedMusicFlow',
    inputSchema: AnalyzeUploadedMusicInputSchema,
    outputSchema: AnalyzeUploadedMusicOutputSchema,
  },
  async input => {
    const {output} = await analyzeUploadedMusicPrompt(input);
    return output!;
  }
);

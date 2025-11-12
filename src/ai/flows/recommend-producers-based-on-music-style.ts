'use server';

/**
 * @fileOverview A flow to recommend music producers based on the sound, style, and genre of an uploaded song.
 *
 * - recommendProducersBasedOnMusicStyle - A function that handles the producer recommendation process.
 * - RecommendProducersBasedOnMusicStyleInput - The input type for the recommendProducersBasedOnMusicStyle function.
 * - RecommendProducersBasedOnMusicStyleOutput - The return type for the recommendProducersBasedOnMusicStyle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendProducersBasedOnMusicStyleInputSchema = z.object({
  detectedLanguage: z.string().describe('The detected language of the song.'),
  genre: z.string().describe('The genre of the song.'),
  tempo: z.number().describe('The tempo of the song in BPM.'),
  mood: z.string().describe('The mood of the song (e.g., Happy, Calm, Energetic).'),
  transcribedLyrics: z.string().describe('The transcribed lyrics of the song.'),
  aiScore: z.number().describe('The AI score/grade of the song (0-100).'),
});

export type RecommendProducersBasedOnMusicStyleInput = z.infer<typeof RecommendProducersBasedOnMusicStyleInputSchema>;

const ProducerSchema = z.object({
  name: z.string().describe('The name of the producer.'),
  location: z.string().describe('The location of the producer.'),
  genres: z.array(z.string()).describe('The genres the producer specializes in.'),
  rating: z.number().describe('The rating of the producer (0-5).'),
  matchPercentage: z.number().describe('The match percentage of the producer to the song (0-100).'),
  bio: z.string().describe('A short bio of the producer.'),
  sampleWorks: z.array(z.string()).describe('URLs to sample works of the producer.'),
  languagesSpoken: z.array(z.string()).describe('Languages spoken by the producer.'),
  contactInfo: z.string().describe('Contact information for the producer.'),
});

const RecommendProducersBasedOnMusicStyleOutputSchema = z.object({
  producers: z.array(ProducerSchema).describe('A list of recommended music producers.'),
});

export type RecommendProducersBasedOnMusicStyleOutput = z.infer<typeof RecommendProducersBasedOnMusicStyleOutputSchema>;

export async function recommendProducersBasedOnMusicStyle(
  input: RecommendProducersBasedOnMusicStyleInput
): Promise<RecommendProducersBasedOnMusicStyleOutput> {
  return recommendProducersBasedOnMusicStyleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendProducersBasedOnMusicStylePrompt',
  input: {schema: RecommendProducersBasedOnMusicStyleInputSchema},
  output: {schema: RecommendProducersBasedOnMusicStyleOutputSchema},
  prompt: `You are an AI music producer recommendation system. Given the following song analysis, recommend a list of music producers that would be a good fit for the artist.

Song Analysis:
Language: {{{detectedLanguage}}}
Genre: {{{genre}}}
Tempo: {{{tempo}}} BPM
Mood: {{{mood}}}
Lyrics: {{{transcribedLyrics}}}
AI Score: {{{aiScore}}}

Output a JSON array of producers, each with name, location, genres, rating, matchPercentage, bio, sampleWorks, languagesSpoken and contactInfo.  The matchPercentage should be a score between 0 and 100 representing how well the producer matches the song. Make sure to include at least 3 producers.

Example Output:
{
  "producers": [
    {
      "name": "Producer A",
      "location": "Los Angeles, CA",
      "genres": ["Hip-Hop", "R&B"],
      "rating": 4.5,
      "matchPercentage": 90,
      "bio": "Producer A is a Grammy-winning producer with over 10 years of experience.",
      "sampleWorks": ["https://example.com/sample1.mp3", "https://example.com/sample2.mp3"],
      "languagesSpoken": ["English", "Spanish"],
      "contactInfo": "producerA@example.com"
    },
   {
      "name": "Producer B",
      "location": "Atlanta, GA",
      "genres": ["Trap", "Hip-Hop"],
      "rating": 4.2,
      "matchPercentage": 85,
      "bio": "Producer B is an up-and-coming producer with a unique sound.",
      "sampleWorks": ["https://example.com/sample3.mp3", "https://example.com/sample4.mp3"],
      "languagesSpoken": ["English"],
      "contactInfo": "producerB@example.com"
    },
    {
      "name": "Producer C",
      "location": "New York, NY",
      "genres": ["Pop", "R&B"],
      "rating": 4.0,
      "matchPercentage": 80,
      "bio": "Producer C is a versatile producer with a wide range of skills.",
      "sampleWorks": ["https://example.com/sample5.mp3", "https://example.com/sample6.mp3"],
      "languagesSpoken": ["English", "French"],
      "contactInfo": "producerC@example.com"
    }
  ]
}

`,
});

const recommendProducersBasedOnMusicStyleFlow = ai.defineFlow(
  {
    name: 'recommendProducersBasedOnMusicStyleFlow',
    inputSchema: RecommendProducersBasedOnMusicStyleInputSchema,
    outputSchema: RecommendProducersBasedOnMusicStyleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

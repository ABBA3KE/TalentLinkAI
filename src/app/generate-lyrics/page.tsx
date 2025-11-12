'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Clipboard, Loader2, Wand2 } from 'lucide-react';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { generateLyrics } from '@/ai/flows/generate-lyrics-in-multiple-languages';
import { Skeleton } from '@/components/ui/skeleton';

const languages = [
  { value: 'English', label: '🇬🇧 English' },
  { value: 'Hausa', label: '🇳🇬 Hausa' },
  { value: 'Yoruba', label: '🇳🇬 Yoruba' },
  { value: 'Igbo', label: '🇳🇬 Igbo' },
];

const styles = ['Romantic', 'Street Vibes', 'Conscious', 'Party', 'Soulful'];

const lyricsFormSchema = z.object({
  theme: z.string().min(10, { message: 'Please describe the theme in at least 10 characters.' }),
  mood: z.string().min(3, { message: 'Please describe the mood.' }),
  style: z.string({ required_error: 'Please select a style.' }),
  language: z.enum(['English', 'Hausa', 'Yoruba', 'Igbo']),
});

export default function GenerateLyricsPage() {
  const [generatedLyrics, setGeneratedLyrics] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof lyricsFormSchema>>({
    resolver: zodResolver(lyricsFormSchema),
    defaultValues: {
      theme: '',
      mood: '',
      language: 'English',
    },
  });

  const onSubmit = async (values: z.infer<typeof lyricsFormSchema>) => {
    setIsLoading(true);
    setGeneratedLyrics('');
    try {
      const result = await generateLyrics(values);
      setGeneratedLyrics(result.lyrics);
    } catch (error) {
      console.error('Lyrics generation failed:', error);
      toast({
        title: 'Generation Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedLyrics) return;
    navigator.clipboard.writeText(generatedLyrics);
    toast({
      title: 'Copied to clipboard!',
    });
  };

  return (
    <div className="flex-1">
      <Header title="AI Lyrics Generator" />
      <main className="container mx-auto max-w-7xl py-12 px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">
            Craft Your Next Hit
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-muted-foreground md:text-xl/relaxed">
            Describe your song's theme, mood, and style, and let our AI songwriter do the rest.
          </p>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 /> Your Inspiration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="theme"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Theme / Keywords</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., love, heartbreak, celebrating life, overcoming struggles" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="mood"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mood</FormLabel>
                          <FormControl>
                            <Textarea placeholder="e.g., Happy, melancholic, energetic" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="style"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Style</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a style" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {styles.map((style) => (
                                <SelectItem key={style} value={style}>
                                  {style}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {languages.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value}>
                                {lang.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading} className="w-full font-semibold">
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Bot className="mr-2 h-4 w-4" />
                    )}
                    Generate Lyrics
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Generated Lyrics</CardTitle>
              <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!generatedLyrics}>
                <Clipboard className="mr-2 h-4 w-4" /> Copy
              </Button>
            </CardHeader>
            <CardContent className="flex-1">
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton
                      key={i}
                      className="h-4 w-full"
                      style={{ width: `${Math.random() * 40 + 50}%` }}
                    />
                  ))}
                </div>
              ) : generatedLyrics ? (
                <pre className="font-sans leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {generatedLyrics}
                </pre>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-muted-foreground">
                  <p>Your AI-generated lyrics will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

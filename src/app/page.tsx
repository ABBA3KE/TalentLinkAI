import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Music, Mic, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Header } from '@/components/header';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');

  const features = [
    {
      icon: Music,
      title: 'AI Sound Analysis',
      description: 'Get deep insights into your music\'s genre, mood, tempo, and more.',
    },
    {
      icon: Mic,
      title: 'AI Lyrics Generator',
      description: 'Create compelling lyrics in multiple languages with the help of AI.',
    },
    {
      icon: Users,
      title: 'Producer Matching',
      description: 'Connect with the perfect producers who match your unique sound and style.',
    },
  ];

  return (
    <div className="flex-1">
      <Header title="Dashboard" />
      <main className="flex flex-1 flex-col">
        <section className="relative flex h-[50vh] w-full items-center justify-center text-center md:h-[60vh]">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
          <div className="relative z-10 container px-4 md:px-6">
            <div className="mx-auto max-w-3xl space-y-4">
              <h1 className="font-headline text-4xl font-bold tracking-tighter text-foreground md:text-6xl">
                Talentlink AI
              </h1>
              <p className="text-lg font-medium text-foreground/80 md:text-xl">
                Empowering Artists. Connecting Talent. Transforming Sound.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                <Button asChild size="lg" className="font-semibold">
                  <Link href="/upload">
                    Upload Now <ArrowRight className="ml-2" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="font-semibold">
                  <Link href="/generate-lyrics">Generate Lyrics</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-background py-12 md:py-20">
          <div className="container px-4 md:px-6">
            <div className="mb-12 space-y-2 text-center">
              <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">
                Your All-in-One Music Platform
              </h2>
              <p className="mx-auto max-w-2xl text-muted-foreground md:text-xl/relaxed">
                Upload your song, analyze your sound, generate lyrics, and find your perfect producer match.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className="rounded-full bg-primary/10 p-3 text-primary">
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

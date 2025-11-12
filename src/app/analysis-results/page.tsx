'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart,
  Languages,
  Mic,
  Music,
  Star,
  User,
  Users,
  Clock,
  Smile,
  Tag,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  recommendProducersBasedOnMusicStyle,
} from '@/ai/flows/recommend-producers-based-on-music-style';
import type { AnalyzeUploadedMusicOutput } from '@/ai/flows/analyze-uploaded-music';
import { ProducerProfileModal } from './producer-profile-modal';
import type { Producer } from './producer-profile-modal';

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function AnalysisResultsPage() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<AnalyzeUploadedMusicOutput | null>(null);
  const [producers, setProducers] = useState<Producer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProducersLoading, setIsProducersLoading] = useState(true);
  const [selectedProducer, setSelectedProducer] = useState<Producer | null>(null);

  useEffect(() => {
    const resultJson = localStorage.getItem('analysisResult');
    if (resultJson) {
      try {
        const result = JSON.parse(resultJson);
        setAnalysis(result);
        setIsLoading(false);
      } catch (e) {
        console.error('Failed to parse analysis result', e);
        router.push('/upload');
      }
    } else {
      router.push('/upload');
    }
  }, [router]);

  useEffect(() => {
    if (analysis) {
      const fetchProducers = async () => {
        setIsProducersLoading(true);
        try {
          const producerRecommendations = await recommendProducersBasedOnMusicStyle({
            detectedLanguage: analysis.detectedLanguages[0] || 'Unknown',
            genre: analysis.predictedGenre,
            tempo: analysis.tempo,
            mood: analysis.mood,
            transcribedLyrics: analysis.transcribedLyrics,
            aiScore: analysis.aiScore,
          });
          const producersWithImages = producerRecommendations.producers.map((p, index) => ({
            ...p,
            profileImage: `https://picsum.photos/seed/prod${index + 1}/128/128`,
            availability: Math.random() > 0.5 ? 'Available' : 'Unavailable',
          }));
          setProducers(producersWithImages);
        } catch (error) {
          console.error('Failed to fetch producers', error);
        } finally {
          setIsProducersLoading(false);
        }
      };

      fetchProducers();
    }
  }, [analysis]);

  const scoreData = useMemo(() => {
    if (!analysis) return [];
    return [
      { name: 'Score', value: analysis.aiScore },
      { name: 'Remaining', value: 100 - analysis.aiScore },
    ];
  }, [analysis]);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted))'];

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Analysis Results" />
        <div className="container mx-auto grid gap-6 p-4 md:p-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="flex-1">
      <Header title="Analysis Results">
        <Button variant="outline" onClick={() => router.push('/upload')}>
          <RefreshCw className="mr-2 h-4 w-4" /> Re-analyze
        </Button>
      </Header>
      <main className="container mx-auto grid gap-6 p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart className="size-5" /> AI Score
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={scoreData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    paddingAngle={2}
                    labelLine={false}
                    label={renderCustomizedLabel}
                  >
                    {scoreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <foreignObject x="50%" y="50%" width="120" height="40" style={{ transform: 'translate(-60px, -20px)', textAlign: 'center' }}>
                    <div className="text-4xl font-bold text-foreground">{analysis.aiScore}</div>
                    <div className="text-sm text-muted-foreground">/ 100</div>
                  </foreignObject>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-6 lg:col-span-2">
            <InfoCard icon={Music} title="Genre" value={analysis.predictedGenre} />
            <InfoCard icon={Smile} title="Mood" value={analysis.mood} />
            <InfoCard icon={Clock} title="Tempo" value={`${Math.round(analysis.tempo)} BPM`} />
            <InfoCard icon={Languages} title="Language" value={analysis.detectedLanguages.join(', ')} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="size-5" />
              Transcribed Lyrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{analysis.transcribedLyrics}</p>
          </CardContent>
        </Card>

        <Separator />

        <div>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold tracking-tighter">
            <Users className="size-6" /> Recommended Producers
          </h2>
          {isProducersLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-56 w-full" />
              ))}
            </div>
          ) : producers.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {producers.map((producer, index) => (
                <ProducerCard key={producer.name} producer={producer} isTopMatch={index < 3} onSelect={() => setSelectedProducer(producer)} />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-muted-foreground">Could not find any producer recommendations. Try with a different track.</p>
          )}
        </div>
      </main>

      {selectedProducer && (
        <ProducerProfileModal producer={selectedProducer} onOpenChange={(open) => !open && setSelectedProducer(null)} />
      )}
    </div>
  );
}

const InfoCard = ({ icon: Icon, title, value }: { icon: React.ElementType; title: string; value: string }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="size-4" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-bold">{value}</p>
    </CardContent>
  </Card>
);

const ProducerCard = ({ producer, isTopMatch, onSelect }: { producer: Producer; isTopMatch: boolean; onSelect: () => void }) => (
  <Card className="overflow-hidden">
    <CardHeader className="relative p-0">
      <div className="flex aspect-video items-center justify-center bg-muted">
        <User className="size-16 text-muted-foreground" />
      </div>
      {isTopMatch && <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground">Top Match</Badge>}
    </CardHeader>
    <CardContent className="space-y-3 p-4">
      <h3 className="text-lg font-semibold">{producer.name}</h3>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Tag className="size-4" />
        {producer.genres.join(', ')}
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Star className="size-4 fill-amber-400 text-amber-400" />
        {producer.rating} / 5
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-sm font-medium">
          <span>Match</span>
          <span>{producer.matchPercentage}%</span>
        </div>
        <Progress value={producer.matchPercentage} />
      </div>
      <Button onClick={onSelect} className="mt-2 w-full">
        View Profile
      </Button>
    </CardContent>
  </Card>
);

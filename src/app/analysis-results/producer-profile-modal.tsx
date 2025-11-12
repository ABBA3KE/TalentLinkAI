'use client';

import { Mail, MapPin, Languages, Music, PlayCircle, Star } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { RecommendProducersBasedOnMusicStyleOutput } from '@/ai/flows/recommend-producers-based-on-music-style';

export type Producer = RecommendProducersBasedOnMusicStyleOutput['producers'][0] & {
  profileImage: string;
  availability: 'Available' | 'Unavailable';
};

interface ProducerProfileModalProps {
  producer: Producer | null;
  onOpenChange: (open: boolean) => void;
}

export function ProducerProfileModal({ producer, onOpenChange }: ProducerProfileModalProps) {
  if (!producer) return null;

  return (
    <Dialog open={!!producer} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24 border-4 border-primary">
              <AvatarImage src={producer.profileImage} alt={producer.name} data-ai-hint="person portrait" />
              <AvatarFallback>{producer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <DialogTitle className="text-3xl font-bold">{producer.name}</DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {producer.location}
              </DialogDescription>
              <div className="flex items-center pt-2">
                <Star className="mr-1 h-5 w-5 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{producer.rating} / 5</span>
              </div>
              <Badge
                variant={producer.availability === 'Available' ? 'default' : 'secondary'}
                className={producer.availability === 'Available' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                {producer.availability}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-muted-foreground">{producer.bio}</p>

          <div className="flex flex-wrap gap-2">
            {producer.genres.map((genre) => (
              <Badge key={genre} variant="secondary">
                {genre}
              </Badge>
            ))}
          </div>

          <Separator />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoItem icon={Languages} label="Languages" value={producer.languagesSpoken.join(', ')} />
            <InfoItem
              icon={Mail}
              label="Contact"
              value={producer.contactInfo}
              isLink={`mailto:${producer.contactInfo}`}
            />
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-2 font-semibold">
              <Music className="h-5 w-5" /> Sample Works
            </h4>
            <div className="space-y-2">
              {producer.sampleWorks.map((work, index) => (
                <div key={index} className="flex items-center justify-between rounded-md bg-muted/50 p-2">
                  <span className="text-sm font-medium">Sample Track {index + 1}</span>
                  <Button variant="ghost" size="icon" asChild>
                    <a href={work} target="_blank" rel="noopener noreferrer">
                      <PlayCircle className="h-5 w-5" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline">Bookmark Producer</Button>
          <Button>Contact Producer</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const InfoItem = ({
  icon: Icon,
  label,
  value,
  isLink,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  isLink?: string;
}) => (
  <div className="flex items-start gap-3">
    <Icon className="mt-1 h-5 w-5 text-primary" />
    <div>
      <p className="font-semibold">{label}</p>
      {isLink ? (
        <a href={isLink} className="text-sm text-muted-foreground hover:underline">
          {value}
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">{value}</p>
      )}
    </div>
  </div>
);

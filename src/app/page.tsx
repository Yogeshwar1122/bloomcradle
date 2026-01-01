import { WeeklyUpdateClient } from '@/app/weekly-update-client';
import Image from 'next/image';
import placeholder from '@/lib/placeholder-images.json';

export default function Home() {
  const heroImage = placeholder.placeholderImages[0];
  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 space-y-2">
            <h1 className="text-3xl font-bold tracking-tight font-headline">
              Your Weekly Progress
            </h1>
            <p className="text-muted-foreground">
              Personalized updates on your pregnancy journey, powered by AI.
            </p>
          </div>
          {heroImage && 
            <Image
              alt={heroImage.description}
              className="rounded-lg object-cover"
              data-ai-hint={heroImage.imageHint}
              height={200}
              src={heroImage.imageUrl}
              width={300}
            />
          }
        </div>
      </div>
      <WeeklyUpdateClient />
    </div>
  );
}

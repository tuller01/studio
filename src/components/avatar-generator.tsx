'use client';

import { useState, useTransition } from 'react';
import { Download, Wand2, Dices } from 'lucide-react';
import { handleGenerateAvatar } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function AvatarGenerator() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);

  const downloadAvatar = async (url: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok.');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'avatar.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      toast({
        title: "Download Failed",
        description: "Could not download the avatar. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onGenerate = () => {
    setGeneratedAvatar(null);
    startTransition(async () => {
      const result = await handleGenerateAvatar();
      if ('error' in result) {
        toast({
            title: "Generation Failed",
            description: result.error,
            variant: "destructive",
        })
      } else {
        setGeneratedAvatar(result.avatarDataUri);
      }
    });
  };
  
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-full max-w-md">
        <Button onClick={onGenerate} disabled={isPending} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg">
            <Wand2 className="mr-2 h-5 w-5" />
            {isPending ? 'Running dice...' : 'Generate'}
        </Button>
      </div>
      
      <div className="w-full max-w-lg flex flex-col items-center justify-center bg-card rounded-lg border p-6 aspect-square">
        {isPending ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center text-muted-foreground">
                <Dices size={64} className="mx-auto mb-4 animate-spin" />
                <p className="font-semibold">Running the dice...</p>
                <p className="text-sm">Generating a random avatar for you.</p>
            </div>
        ) : generatedAvatar ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                <img
                    src={generatedAvatar}
                    alt="Generated Avatar"
                    width={512}
                    height={512}
                    className="rounded-lg object-contain aspect-square max-w-full max-h-full"
                    data-ai-hint="avatar illustration"
                />
                <Button onClick={() => downloadAvatar(generatedAvatar)} variant="secondary" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    <Download className="mr-2 h-4 w-4" />
                    Download PNG
                </Button>
            </div>
        ) : (
            <div className="text-center text-muted-foreground">
                <Wand2 size={48} className="mx-auto mb-4" />
                <p className="font-semibold">Your generated avatar will appear here.</p>
                <p className="text-sm">Click "Generate" to begin.</p>
            </div>
        )}
      </div>
    </div>
  );
}

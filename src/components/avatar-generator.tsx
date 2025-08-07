'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Download, Palette, Plus, Settings, Trash2, Wand2 } from 'lucide-react';
import { handleGenerateAvatar } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

interface Setting {
  id: number;
  name: string;
  value: number;
}

export default function AvatarGenerator() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [style, setStyle] = useState('Cartoon');
  const [settings, setSettings] = useState<Setting[]>([
    { id: Date.now(), name: 'complexity', value: 50 },
    { id: Date.now() + 1, name: 'vibrancy', value: 70 },
  ]);
  const [newSettingName, setNewSettingName] = useState('');
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);

  const handleSettingValueChange = (id: number, value: number[]) => {
    setSettings(settings.map(s => (s.id === id ? { ...s, value: value[0] } : s)));
  };

  const handleAddNewSetting = () => {
    if (newSettingName.trim() && !settings.find(s => s.name === newSettingName.trim())) {
      setSettings([...settings, { id: Date.now(), name: newSettingName.trim(), value: 50 }]);
      setNewSettingName('');
    } else {
        toast({
            title: "Invalid Setting Name",
            description: "Setting name cannot be empty or a duplicate.",
            variant: "destructive",
        })
    }
  };

  const handleRemoveSetting = (id: number) => {
    setSettings(settings.filter(s => s.id !== id));
  };
  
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
      const settingsObject = settings.reduce((acc, setting) => {
        acc[setting.name] = setting.value;
        return acc;
      }, {} as Record<string, number>);

      const result = await handleGenerateAvatar({ stylePrompt: style, settings: settingsObject });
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Palette /> Avatar Style</CardTitle>
          <CardDescription>Choose the overall aesthetic for your avatar.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={style} onValueChange={setStyle}>
            <SelectTrigger>
              <SelectValue placeholder="Select a style" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cartoon">Cartoon</SelectItem>
              <SelectItem value="Realistic">Realistic</SelectItem>
              <SelectItem value="Abstract">Abstract</SelectItem>
              <SelectItem value="Pixel Art">Pixel Art</SelectItem>
              <SelectItem value="Fantasy">Fantasy</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Settings /> Basic Settings</CardTitle>
          <CardDescription>Fine-tune the features of your avatar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {settings.map(setting => (
            <div key={setting.id} className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor={`slider-${setting.id}`} className="capitalize">{setting.name}</Label>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground w-8 text-right">{setting.value}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveSetting(setting.id)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </div>
              </div>
              <Slider
                id={`slider-${setting.id}`}
                value={[setting.value]}
                onValueChange={(value) => handleSettingValueChange(setting.id, value)}
                max={100}
                step={1}
              />
            </div>
          ))}
          <div className="flex items-center gap-2 pt-4">
            <Input
              type="text"
              placeholder="New setting name"
              value={newSettingName}
              onChange={e => setNewSettingName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddNewSetting()}
            />
            <Button variant="outline" size="icon" onClick={handleAddNewSetting}><Plus className="h-4 w-4" /></Button>
          </div>
        </CardContent>
        <CardFooter>
            <Button onClick={onGenerate} disabled={isPending} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                <Wand2 className="mr-2 h-4 w-4" />
                {isPending ? 'Generating...' : 'Generate Avatar'}
            </Button>
        </CardFooter>
      </Card>
      
      <div className="lg:col-span-2 flex flex-col items-center justify-center bg-card rounded-lg border p-6 aspect-square">
        {isPending ? (
            <div className="w-full h-full flex flex-col items-center justify-center">
                <Skeleton className="w-full max-w-md h-full max-h-md rounded-lg" />
                <p className="mt-4 text-muted-foreground animate-pulse">Forging your avatar...</p>
            </div>
        ) : generatedAvatar ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                <Image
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
                <p className="text-sm">Adjust the settings and click "Generate Avatar".</p>
            </div>
        )}
      </div>
    </div>
  );
}

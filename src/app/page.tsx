
'use client';

import { useEffect, useState } from 'react';
import AvatarGenerator from '@/components/avatar-generator';
import { handleGenerateAvatarCollage } from '@/app/actions';

export default function Home() {
  const [backgroundUrl, setBackgroundUrl] = useState('');

  useEffect(() => {
    async function fetchBackground() {
      const result = await handleGenerateAvatarCollage();
      if ('collageDataUri' in result) {
        setBackgroundUrl(result.collageDataUri);
      } else {
        console.error(result.error);
      }
    }
    fetchBackground();
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 z-0 opacity-20"
        style={{
          backgroundImage: `url('${backgroundUrl}')`,
          backgroundRepeat: 'repeat',
          backgroundSize: '400px 400px',
        }}
      ></div>
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-foreground tracking-tight">
            Need <span className="text-primary">Avatar?</span>
          </h1>
          <p className="text-muted-foreground mt-2 md:mt-4 text-base sm:text-lg max-w-2xl mx-auto">
            Craft your unique AI-powered avatar. Click the button and let our AI bring your new identity to life with a random style.
          </p>
        </header>

        <main>
          <AvatarGenerator />
        </main>
      </div>
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { handleGenerateAvatarGrid } from '@/app/actions';
import { Skeleton } from './ui/skeleton';

export default function BackgroundAvatars() {
  const [avatarUrls, setAvatarUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAvatars() {
      setIsLoading(true);
      const result = await handleGenerateAvatarGrid();
      if ('avatarDataUris' in result) {
        setAvatarUrls(result.avatarDataUris);
      } else {
        console.error(result.error);
        // If there's an error, we should probably stop loading
        // and maybe show a fallback. For now, just stop loading.
      }
      setIsLoading(false);
    }
    fetchAvatars();
  }, []);

  return (
    <div className="fixed inset-0 z-0 opacity-100">
      <div className="grid grid-cols-4 grid-rows-4 w-full h-full">
        {isLoading &&
          Array.from({ length: 16 }).map((_, i) => (
            <Skeleton key={i} className="w-full h-full" />
          ))}
        {!isLoading &&
          avatarUrls.map((url, i) => (
            <div key={i} className="w-full h-full">
              <img src={url} alt={`background-avatar-${i}`} className="w-full h-full object-cover" />
            </div>
          ))}
      </div>
    </div>
  );
}

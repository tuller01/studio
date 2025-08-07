import PageContent from '@/components/page-content';
import { handleGenerateAvatarCollage } from '@/app/actions';

export default async function Home() {
  let backgroundUrl = '';
  try {
    const result = await handleGenerateAvatarCollage();
    if ('collageDataUri' in result) {
      backgroundUrl = result.collageDataUri;
    } else {
      console.error(result.error);
    }
  } catch (error) {
    console.error('Failed to generate avatar collage for background', error);
  }

  return <PageContent backgroundUrl={backgroundUrl} />;
}

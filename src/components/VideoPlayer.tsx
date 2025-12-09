import { useEffect } from 'react';
import { Video, incrementViews } from '@/utils/storage';

interface VideoPlayerProps {
  video: Video;
}

const VideoPlayer = ({ video }: VideoPlayerProps) => {
  useEffect(() => {
    // Increment views when video loads
    incrementViews(video.id);
  }, [video.id]);

  // Extract src from iframe embed URL or use directly
  const getEmbedSrc = (embedUrl: string): string => {
    // If it's already a full URL, return it
    if (embedUrl.startsWith('http')) {
      return embedUrl;
    }
    // If it contains iframe tag, extract src
    const match = embedUrl.match(/src="([^"]+)"/);
    return match ? match[1] : embedUrl;
  };

  return (
    <div className="relative w-full aspect-video bg-background rounded-xl overflow-hidden glass-card">
      <iframe
        src={getEmbedSrc(video.embedUrl)}
        title={video.title}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

export default VideoPlayer;

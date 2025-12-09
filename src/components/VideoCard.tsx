import { Link } from 'react-router-dom';
import { Play, Eye, Heart, Clock } from 'lucide-react';
import { Video } from '@/utils/storage';
import { formatDistanceToNow } from 'date-fns';

interface VideoCardProps {
  video: Video;
  index?: number;
}

const VideoCard = ({ video, index = 0 }: VideoCardProps) => {
  const formatViews = (views: number): string => {
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + 'M';
    }
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
  };

  return (
    <Link
      to={`/video/${video.id}`}
      className="group video-card glass-card-hover overflow-hidden animate-fade-up block"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="video-card-overlay" />
        
        {/* Play Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-6 h-6 text-primary-foreground fill-current ml-1" />
          </div>
        </div>

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 bg-primary/90 text-primary-foreground text-xs font-medium rounded-full">
            {video.category}
          </span>
        </div>

        {/* Stats Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-1 text-foreground text-xs bg-background/80 px-2 py-1 rounded-full backdrop-blur-sm">
            <Eye className="w-3 h-3" />
            {formatViews(video.views)}
          </div>
          <div className="flex items-center gap-1 text-foreground text-xs bg-background/80 px-2 py-1 rounded-full backdrop-blur-sm">
            <Heart className="w-3 h-3" />
            {video.likes.length}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
          {video.title}
        </h3>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="hover:text-primary transition-colors">{video.publisher}</span>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{formatDistanceToNow(new Date(video.uploadDate), { addSuffix: true })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;

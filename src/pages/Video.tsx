import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Eye, Calendar, User, Share2, Flag, Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import VideoPlayer from '@/components/VideoPlayer';
import VideoCard from '@/components/VideoCard';
import CommentBox from '@/components/CommentBox';
import { 
  getVideoById, 
  getVideos, 
  toggleLike, 
  Video as VideoType,
  isSubscribed,
  toggleSubscription,
  getSubscriberCount
} from '@/utils/storage';
import { getUser, isAuthenticated } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

const Video = () => {
  const { id } = useParams();
  const [video, setVideo] = useState<VideoType | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<VideoType[]>([]);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const { toast } = useToast();

  const loadVideo = () => {
    if (!id) return;
    
    const foundVideo = getVideoById(id);
    if (foundVideo) {
      setVideo(foundVideo);
      setLikeCount(foundVideo.likes.length);
      
      const user = getUser();
      if (user) {
        setIsLiked(foundVideo.likes.includes(user.username));
        setSubscribed(isSubscribed(user.username, foundVideo.publisher));
      }
      setSubscriberCount(getSubscriberCount(foundVideo.publisher));
      
      // Get related videos
      const allVideos = getVideos();
      const related = allVideos
        .filter(v => v.id !== id && v.category === foundVideo.category)
        .slice(0, 4);
      setRelatedVideos(related);
    }
  };

  useEffect(() => {
    loadVideo();
  }, [id]);

  const handleLike = () => {
    if (!isAuthenticated()) {
      toast({
        title: 'Login Required',
        description: 'You must be logged in to like videos.',
        variant: 'destructive',
      });
      return;
    }

    const user = getUser();
    if (!user || !video) return;

    const liked = toggleLike(video.id, user.username);
    setIsLiked(liked);
    setLikeCount(prev => liked ? prev + 1 : prev - 1);
    
    toast({
      title: liked ? 'Liked!' : 'Unliked',
      description: liked ? 'Added to your liked videos.' : 'Removed from your liked videos.',
    });
  };

  const handleSubscribe = () => {
    if (!isAuthenticated()) {
      toast({
        title: 'Login Required',
        description: 'You must be logged in to subscribe.',
        variant: 'destructive',
      });
      return;
    }

    const user = getUser();
    if (!user || !video) return;

    if (user.username === video.publisher) {
      toast({
        title: 'Cannot Subscribe',
        description: 'You cannot subscribe to yourself.',
        variant: 'destructive',
      });
      return;
    }

    const isNowSubscribed = toggleSubscription(user.username, video.publisher);
    setSubscribed(isNowSubscribed);
    setSubscriberCount(prev => isNowSubscribed ? prev + 1 : prev - 1);
    
    toast({
      title: isNowSubscribed ? 'Subscribed!' : 'Unsubscribed',
      description: isNowSubscribed 
        ? `You are now following ${video.publisher}.`
        : `You unfollowed ${video.publisher}.`,
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link Copied!',
        description: 'Video link copied to clipboard.',
      });
    } catch {
      toast({
        title: 'Share Failed',
        description: 'Could not copy link to clipboard.',
        variant: 'destructive',
      });
    }
  };

  if (!video) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">Video not found</p>
          <Link to="/" className="text-primary hover:underline mt-4 inline-block">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const formatViews = (views: number): string => {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M';
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K';
    return views.toString();
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <VideoPlayer video={video} />

            {/* Video Info */}
            <div className="glass-card p-6 rounded-xl animate-fade-up">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <span className="inline-block px-3 py-1 bg-primary/20 text-primary text-sm font-medium rounded-full mb-3">
                    {video.category}
                  </span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                    {video.title}
                  </h1>
                  <div className="flex items-center gap-4 text-muted-foreground text-sm">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {formatViews(video.views)} views
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDistanceToNow(new Date(video.uploadDate), { addSuffix: true })}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    variant={isLiked ? "default" : "outline"}
                    onClick={handleLike}
                    className={isLiked ? "glow-button" : "border-border hover:bg-secondary"}
                  >
                    <Heart className={`w-4 h-4 mr-2 ${isLiked ? 'fill-current' : ''}`} />
                    {likeCount}
                  </Button>
                  <Button variant="outline" onClick={handleShare} className="border-border hover:bg-secondary">
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Publisher Info */}
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-border/50">
                <Link to={`/search?publisher=${video.publisher}`} className="flex items-center gap-3 group">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {video.publisher}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {subscriberCount} subscribers
                    </p>
                  </div>
                </Link>
                
                {getUser()?.username !== video.publisher && (
                  <Button
                    onClick={handleSubscribe}
                    variant={subscribed ? "outline" : "default"}
                    className={subscribed ? "border-border hover:bg-secondary" : "glow-button"}
                  >
                    {subscribed ? (
                      <>
                        <BellOff className="w-4 h-4 mr-2" />
                        Unsubscribe
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4 mr-2" />
                        Subscribe
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Description */}
              <div className="mt-6 pt-6 border-t border-border/50">
                <h4 className="font-semibold text-foreground mb-2">Description</h4>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {video.description}
                </p>
              </div>
            </div>

            {/* Comments */}
            <CommentBox
              videoId={video.id}
              comments={video.comments}
              onCommentAdded={loadVideo}
            />
          </div>

          {/* Sidebar - Related Videos */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-foreground mb-4">Related Videos</h3>
            <div className="space-y-4">
              {relatedVideos.length === 0 ? (
                <p className="text-muted-foreground">No related videos found.</p>
              ) : (
                relatedVideos.map((video, index) => (
                  <VideoCard key={video.id} video={video} index={index} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Video;

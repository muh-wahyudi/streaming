import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Video, Eye, Heart, Edit, Trash2, Plus, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMenu from '@/components/DashboardMenu';
import { getVideosByPublisher, deleteVideo, Video as VideoType } from '@/utils/storage';
import { getUser } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const DashboardVideos = () => {
  const [videos, setVideos] = useState<VideoType[]>([]);
  const { toast } = useToast();
  const user = getUser();

  const loadVideos = () => {
    if (!user) return;
    const userVideos = getVideosByPublisher(user.username);
    setVideos(userVideos);
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const handleDelete = (videoId: string) => {
    deleteVideo(videoId);
    loadVideos();
    toast({
      title: 'Video Deleted',
      description: 'Your video has been deleted successfully.',
    });
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="min-h-screen pt-16 flex">
      <DashboardMenu />
      
      <main className="flex-1 p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Video className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">My Videos</h1>
                <p className="text-muted-foreground">{videos.length} videos uploaded</p>
              </div>
            </div>
            <Button asChild className="glow-button">
              <Link to="/upload">
                <Plus className="w-4 h-4 mr-2" />
                Upload New
              </Link>
            </Button>
          </div>

          {/* Videos Grid */}
          {videos.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Videos Yet</h3>
              <p className="text-muted-foreground mb-6">Start sharing your content with the world!</p>
              <Button asChild className="glow-button">
                <Link to="/upload">Upload Your First Video</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video, index) => (
                <div
                  key={video.id}
                  className="glass-card rounded-xl overflow-hidden animate-fade-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative aspect-video">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-1 bg-background/80 backdrop-blur-sm text-xs font-medium rounded-full">
                        {video.category}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <Link
                      to={`/video/${video.id}`}
                      className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 mb-2"
                    >
                      {video.title}
                    </Link>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {formatNumber(video.views)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {video.likes.length}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" />
                        {video.comments.length}
                      </span>
                    </div>
                    
                    <div className="text-xs text-muted-foreground mb-4">
                      Uploaded {formatDistanceToNow(new Date(video.uploadDate), { addSuffix: true })}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1 border-border hover:bg-secondary"
                      >
                        <Link to={`/upload?edit=${video.id}`}>
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Link>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/50 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Video</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{video.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(video.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardVideos;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Video, Eye, Heart, Users, Upload, Edit, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMenu from '@/components/DashboardMenu';
import { getVideosByPublisher, deleteVideo, Video as VideoType, getSubscriberCount } from '@/utils/storage';
import { getUser } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';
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

const Dashboard = () => {
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [stats, setStats] = useState({ totalViews: 0, totalLikes: 0, subscribers: 0 });
  const { toast } = useToast();
  const user = getUser();

  const loadData = () => {
    if (!user) return;
    
    const userVideos = getVideosByPublisher(user.username);
    setVideos(userVideos);
    
    const totalViews = userVideos.reduce((sum, v) => sum + v.views, 0);
    const totalLikes = userVideos.reduce((sum, v) => sum + v.likes.length, 0);
    const subscribers = getSubscriberCount(user.username);
    
    setStats({ totalViews, totalLikes, subscribers });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = (videoId: string) => {
    deleteVideo(videoId);
    loadData();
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
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.username}!</p>
            </div>
            <Button asChild className="glow-button">
              <Link to="/upload">
                <Plus className="w-4 h-4 mr-2" />
                Upload Video
              </Link>
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="glass-card p-6 rounded-xl animate-fade-up">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Video className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Total Videos</p>
                  <p className="text-2xl font-bold text-foreground">{videos.length}</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl animate-fade-up animation-delay-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Total Views</p>
                  <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalViews)}</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl animate-fade-up animation-delay-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Total Likes</p>
                  <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalLikes)}</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl animate-fade-up animation-delay-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Subscribers</p>
                  <p className="text-2xl font-bold text-foreground">{formatNumber(stats.subscribers)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Videos List */}
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="p-6 border-b border-border/50">
              <h2 className="text-xl font-semibold text-foreground">Your Videos</h2>
            </div>
            
            {videos.length === 0 ? (
              <div className="p-12 text-center">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">You haven't uploaded any videos yet.</p>
                <Button asChild className="glow-button">
                  <Link to="/upload">Upload Your First Video</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {videos.map((video, index) => (
                  <div
                    key={video.id}
                    className="p-4 flex items-center gap-4 hover:bg-secondary/30 transition-colors animate-fade-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-32 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/video/${video.id}`}
                        className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
                      >
                        {video.title}
                      </Link>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span>{video.category}</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {formatNumber(video.views)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {video.likes.length}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Link to={`/upload?edit=${video.id}`}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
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
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

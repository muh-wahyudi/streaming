import { useState, useEffect } from 'react';
import { BarChart3, Eye, Heart, MessageCircle, Users, TrendingUp } from 'lucide-react';
import DashboardMenu from '@/components/DashboardMenu';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface VideoAnalytics {
  id: string;
  title: string;
  thumbnail_url: string;
  views: number;
  likes_count: number;
  comments_count: number;
  created_at: string;
}

interface OverallStats {
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalSubscribers: number;
  totalVideos: number;
}

const DashboardAnalytics = () => {
  const [videos, setVideos] = useState<VideoAnalytics[]>([]);
  const [stats, setStats] = useState<OverallStats>({
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    totalSubscribers: 0,
    totalVideos: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    // Get videos with their stats
    const { data: videosData } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, views, created_at')
      .eq('publisher_id', user?.id)
      .order('views', { ascending: false });

    if (videosData) {
      // Get likes and comments for each video
      const videoIds = videosData.map(v => v.id);
      
      const { data: likesData } = await supabase
        .from('likes')
        .select('video_id')
        .in('video_id', videoIds);

      const { data: commentsData } = await supabase
        .from('comments')
        .select('video_id')
        .in('video_id', videoIds);

      const likesMap = (likesData || []).reduce((acc, like) => {
        acc[like.video_id] = (acc[like.video_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const commentsMap = (commentsData || []).reduce((acc, comment) => {
        acc[comment.video_id] = (acc[comment.video_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const enrichedVideos = videosData.map(video => ({
        ...video,
        likes_count: likesMap[video.id] || 0,
        comments_count: commentsMap[video.id] || 0,
      }));

      setVideos(enrichedVideos);

      // Calculate totals
      const totalViews = enrichedVideos.reduce((sum, v) => sum + v.views, 0);
      const totalLikes = enrichedVideos.reduce((sum, v) => sum + v.likes_count, 0);
      const totalComments = enrichedVideos.reduce((sum, v) => sum + v.comments_count, 0);

      // Get subscriber count
      const { count: subscriberCount } = await supabase
        .from('subscriptions')
        .select('*', { count: 'exact', head: true })
        .eq('channel_id', user?.id);

      setStats({
        totalViews,
        totalLikes,
        totalComments,
        totalSubscribers: subscriberCount || 0,
        totalVideos: enrichedVideos.length,
      });
    }

    setIsLoading(false);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <DashboardMenu />
          
          <div className="lg:col-span-3">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Video Analytics</h1>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
                {/* Stats Overview */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                  <Card className="glass-card border-border/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        Total Views
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalViews)}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-card border-border/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Heart className="w-4 h-4" />
                        Total Likes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalLikes)}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-card border-border/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <MessageCircle className="w-4 h-4" />
                        Comments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalComments)}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-card border-border/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Subscribers
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-foreground">{formatNumber(stats.totalSubscribers)}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-card border-border/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Videos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-foreground">{stats.totalVideos}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Video Performance Table */}
                <div className="glass-card rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-border/50">
                    <h2 className="text-lg font-semibold text-foreground">Video Performance</h2>
                  </div>
                  
                  {videos.length === 0 ? (
                    <div className="text-center py-12">
                      <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No videos uploaded yet</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-sm text-muted-foreground border-b border-border/50">
                            <th className="p-4">Video</th>
                            <th className="p-4 text-center">Views</th>
                            <th className="p-4 text-center">Likes</th>
                            <th className="p-4 text-center">Comments</th>
                            <th className="p-4 text-right">Published</th>
                          </tr>
                        </thead>
                        <tbody>
                          {videos.map((video) => (
                            <tr key={video.id} className="border-b border-border/30 hover:bg-secondary/30">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={video.thumbnail_url}
                                    alt={video.title}
                                    className="w-24 h-14 object-cover rounded"
                                  />
                                  <span className="font-medium text-foreground line-clamp-2 max-w-xs">
                                    {video.title}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4 text-center text-foreground">{formatNumber(video.views)}</td>
                              <td className="p-4 text-center text-foreground">{formatNumber(video.likes_count)}</td>
                              <td className="p-4 text-center text-foreground">{formatNumber(video.comments_count)}</td>
                              <td className="p-4 text-right text-muted-foreground">{formatDate(video.created_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAnalytics;

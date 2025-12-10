import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Trash2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMenu from '@/components/DashboardMenu';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface WatchLaterItem {
  id: string;
  added_at: string;
  video: {
    id: string;
    title: string;
    thumbnail_url: string;
    category: string;
    views: number;
  };
}

const DashboardWatchLater = () => {
  const [watchLater, setWatchLater] = useState<WatchLaterItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadWatchLater();
    }
  }, [user]);

  const loadWatchLater = async () => {
    // First get the Watch Later playlist
    const { data: playlist } = await supabase
      .from('playlists')
      .select('id')
      .eq('user_id', user?.id)
      .eq('is_watch_later', true)
      .maybeSingle();

    if (playlist) {
      const { data, error } = await supabase
        .from('playlist_videos')
        .select(`
          id,
          added_at,
          video:videos (
            id,
            title,
            thumbnail_url,
            category,
            views
          )
        `)
        .eq('playlist_id', playlist.id)
        .order('added_at', { ascending: false });

      if (!error && data) {
        setWatchLater(data as unknown as WatchLaterItem[]);
      }
    }
    setIsLoading(false);
  };

  const removeFromWatchLater = async (playlistVideoId: string) => {
    const { error } = await supabase
      .from('playlist_videos')
      .delete()
      .eq('id', playlistVideoId);

    if (!error) {
      setWatchLater(prev => prev.filter(w => w.id !== playlistVideoId));
      toast({
        title: 'Removed',
        description: 'Video removed from Watch Later.',
      });
    }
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
              <Clock className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Watch Later</h1>
              <span className="text-muted-foreground">({watchLater.length} videos)</span>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : watchLater.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-foreground mb-2">No videos saved</h2>
                <p className="text-muted-foreground mb-4">Save videos to watch them later</p>
                <Button asChild>
                  <Link to="/">Browse Videos</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {watchLater.map((item) => (
                  <div key={item.id} className="glass-card p-4 rounded-xl flex gap-4 group">
                    <Link to={`/video/${item.video.id}`} className="relative flex-shrink-0">
                      <img
                        src={item.video.thumbnail_url}
                        alt={item.video.title}
                        className="w-40 h-24 object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                        <Play className="w-8 h-8 text-white fill-current" />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/video/${item.video.id}`} className="hover:text-primary transition-colors">
                        <h3 className="font-semibold text-foreground line-clamp-2">{item.video.title}</h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">{item.video.category}</p>
                      <p className="text-sm text-muted-foreground">{item.video.views.toLocaleString()} views</p>
                      <p className="text-xs text-muted-foreground mt-2">Added {formatDate(item.added_at)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromWatchLater(item.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardWatchLater;

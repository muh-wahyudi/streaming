import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMenu from '@/components/DashboardMenu';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface WatchHistoryItem {
  id: string;
  watched_at: string;
  video: {
    id: string;
    title: string;
    thumbnail_url: string;
    category: string;
    views: number;
  };
}

const DashboardHistory = () => {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    const { data, error } = await supabase
      .from('watch_history')
      .select(`
        id,
        watched_at,
        video:videos (
          id,
          title,
          thumbnail_url,
          category,
          views
        )
      `)
      .eq('user_id', user?.id)
      .order('watched_at', { ascending: false });

    if (!error && data) {
      setHistory(data as unknown as WatchHistoryItem[]);
    }
    setIsLoading(false);
  };

  const clearHistory = async () => {
    const { error } = await supabase
      .from('watch_history')
      .delete()
      .eq('user_id', user?.id);

    if (!error) {
      setHistory([]);
      toast({
        title: 'History Cleared',
        description: 'Your watch history has been cleared.',
      });
    }
  };

  const removeFromHistory = async (historyId: string) => {
    const { error } = await supabase
      .from('watch_history')
      .delete()
      .eq('id', historyId);

    if (!error) {
      setHistory(prev => prev.filter(h => h.id !== historyId));
      toast({
        title: 'Removed',
        description: 'Video removed from history.',
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <DashboardMenu />
          
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <History className="w-8 h-8 text-primary" />
                <h1 className="text-2xl font-bold text-foreground">Watch History</h1>
              </div>
              {history.length > 0 && (
                <Button variant="outline" onClick={clearHistory} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-foreground mb-2">No watch history</h2>
                <p className="text-muted-foreground mb-4">Videos you watch will appear here</p>
                <Button asChild>
                  <Link to="/">Browse Videos</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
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
                      <p className="text-xs text-muted-foreground mt-2">Watched {formatDate(item.watched_at)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromHistory(item.id)}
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

export default DashboardHistory;

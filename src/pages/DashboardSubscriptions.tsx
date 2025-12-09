import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, User, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMenu from '@/components/DashboardMenu';
import { getUserSubscriptions, toggleSubscription, getSubscriberCount, getVideosByPublisher } from '@/utils/storage';
import { getUser } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';

const DashboardSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const { toast } = useToast();
  const user = getUser();

  const loadSubscriptions = () => {
    if (!user) return;
    setSubscriptions(getUserSubscriptions(user.username));
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const handleUnsubscribe = (publisher: string) => {
    if (!user) return;
    toggleSubscription(user.username, publisher);
    loadSubscriptions();
    toast({
      title: 'Unsubscribed',
      description: `You have unfollowed ${publisher}.`,
    });
  };

  return (
    <div className="min-h-screen pt-16 flex">
      <DashboardMenu />
      
      <main className="flex-1 p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Subscriptions</h1>
              <p className="text-muted-foreground">Creators you follow</p>
            </div>
          </div>

          {/* Subscriptions List */}
          {subscriptions.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Subscriptions</h3>
              <p className="text-muted-foreground mb-6">
                Start following your favorite creators to see them here!
              </p>
              <Button asChild className="glow-button">
                <Link to="/">Explore Videos</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {subscriptions.map((publisher, index) => {
                const videoCount = getVideosByPublisher(publisher).length;
                const subscriberCount = getSubscriberCount(publisher);
                
                return (
                  <div
                    key={publisher}
                    className="glass-card p-6 rounded-xl flex items-center justify-between animate-fade-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <Link
                      to={`/search?publisher=${publisher}`}
                      className="flex items-center gap-4 group"
                    >
                      <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                        <User className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {publisher}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{subscriberCount} subscribers</span>
                          <span>{videoCount} videos</span>
                        </div>
                      </div>
                    </Link>
                    
                    <Button
                      variant="outline"
                      onClick={() => handleUnsubscribe(publisher)}
                      className="border-border hover:bg-secondary hover:text-destructive"
                    >
                      <BellOff className="w-4 h-4 mr-2" />
                      Unsubscribe
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardSubscriptions;

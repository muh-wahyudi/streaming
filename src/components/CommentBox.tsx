import { useState } from 'react';
import { Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Comment, addComment, getVideoById } from '@/utils/storage';
import { getUser, isAuthenticated } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface CommentBoxProps {
  videoId: string;
  comments: Comment[];
  onCommentAdded: () => void;
}

const CommentBox = ({ videoId, comments, onCommentAdded }: CommentBoxProps) => {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      toast({
        title: 'Login Required',
        description: 'You must be logged in to comment.',
        variant: 'destructive',
      });
      return;
    }

    if (!text.trim()) {
      toast({
        title: 'Empty Comment',
        description: 'Please write something before submitting.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const user = getUser();
    
    const newComment: Comment = {
      user: user!.username,
      text: text.trim(),
      date: new Date().toISOString().split('T')[0],
    };

    addComment(videoId, newComment);
    setText('');
    setIsSubmitting(false);
    onCommentAdded();
    
    toast({
      title: 'Comment Posted',
      description: 'Your comment has been added successfully.',
    });
  };

  return (
    <div className="glass-card p-6 rounded-xl">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Comments ({comments.length})
      </h3>

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <Textarea
          placeholder={isAuthenticated() ? "Write a comment..." : "Login to comment..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="bg-secondary/50 border-border/50 min-h-[100px] mb-3 focus:border-primary"
          disabled={!isAuthenticated()}
        />
        <Button
          type="submit"
          disabled={!isAuthenticated() || isSubmitting || !text.trim()}
          className="glow-button"
        >
          <Send className="w-4 h-4 mr-2" />
          Post Comment
        </Button>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment, index) => (
            <div
              key={index}
              className="flex gap-4 p-4 bg-secondary/30 rounded-lg animate-fade-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-foreground">{comment.user}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(comment.date), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-muted-foreground">{comment.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentBox;

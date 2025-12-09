import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Link as LinkIcon, Image, FileText, Tag, AlignLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import DashboardMenu from '@/components/DashboardMenu';
import { saveVideo, updateVideo, getVideoById, CATEGORIES } from '@/utils/storage';
import { getUser } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';

const UploadVideo = () => {
  const [title, setTitle] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const user = getUser();

  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const video = getVideoById(editId);
      if (video && video.publisher === user?.username) {
        setTitle(video.title);
        setEmbedUrl(video.embedUrl);
        setThumbnail(video.thumbnail);
        setCategory(video.category);
        setDescription(video.description);
        setIsEditing(true);
      }
    }
  }, [searchParams, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Not Authenticated',
        description: 'Please login to upload videos.',
        variant: 'destructive',
      });
      return;
    }

    if (!title || !embedUrl || !thumbnail || !category) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    const editId = searchParams.get('edit');
    
    if (isEditing && editId) {
      updateVideo(editId, {
        title,
        embedUrl,
        thumbnail,
        category,
        description,
      });
      toast({
        title: 'Video Updated!',
        description: 'Your video has been updated successfully.',
      });
    } else {
      saveVideo({
        title,
        embedUrl,
        thumbnail,
        category,
        description,
        publisher: user.username,
      });
      toast({
        title: 'Video Uploaded!',
        description: 'Your video has been published successfully.',
      });
    }

    setIsLoading(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen pt-16 flex">
      <DashboardMenu />
      
      <main className="flex-1 p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-8 rounded-2xl animate-scale-in">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Upload className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {isEditing ? 'Edit Video' : 'Upload Video'}
                </h1>
                <p className="text-muted-foreground">
                  {isEditing ? 'Update your video details' : 'Share your content with the world'}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Title *
                </Label>
                <Input
                  id="title"
                  placeholder="Enter video title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="embedUrl" className="text-foreground flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Embed URL *
                </Label>
                <Input
                  id="embedUrl"
                  placeholder="https://www.youtube.com/embed/..."
                  value={embedUrl}
                  onChange={(e) => setEmbedUrl(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Paste the embed URL from YouTube, Vimeo, or other video platforms
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="thumbnail" className="text-foreground flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Thumbnail URL *
                </Label>
                <Input
                  id="thumbnail"
                  placeholder="https://example.com/image.jpg"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                  required
                />
                {thumbnail && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-border/50">
                    <img
                      src={thumbnail}
                      alt="Thumbnail preview"
                      className="w-full h-40 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-foreground flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Category *
                </Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger className="bg-secondary/50 border-border/50 focus:border-primary">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {CATEGORIES.filter(c => c !== 'All').map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground flex items-center gap-2">
                  <AlignLeft className="w-4 h-4" />
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your video..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary min-h-[120px]"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 border-border hover:bg-secondary"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 glow-button"
                  disabled={isLoading}
                >
                  {isLoading 
                    ? (isEditing ? 'Updating...' : 'Uploading...') 
                    : (isEditing ? 'Update Video' : 'Upload Video')
                  }
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UploadVideo;

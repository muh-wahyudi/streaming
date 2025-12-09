import { useState, useEffect } from 'react';
import { Grid3X3, Film, Cpu, ChefHat, GraduationCap, Trophy, Music, Gamepad2, Clapperboard, Newspaper } from 'lucide-react';
import VideoCard from '@/components/VideoCard';
import { getVideos, CATEGORIES, Video } from '@/utils/storage';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  All: Grid3X3,
  Documentary: Film,
  Technology: Cpu,
  Cooking: ChefHat,
  Education: GraduationCap,
  Sports: Trophy,
  Music: Music,
  Gaming: Gamepad2,
  Entertainment: Clapperboard,
  News: Newspaper,
};

const Categories = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setVideos(getVideos());
  }, []);

  const filteredVideos = selectedCategory === 'All'
    ? videos
    : videos.filter(v => v.category === selectedCategory);

  const getCategoryCount = (category: string): number => {
    if (category === 'All') return videos.length;
    return videos.filter(v => v.category === category).length;
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Categories</h1>
          <p className="text-muted-foreground">Browse videos by category</p>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-12">
          {CATEGORIES.map((category, index) => {
            const Icon = categoryIcons[category] || Grid3X3;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`p-4 rounded-xl transition-all duration-300 animate-fade-up ${
                  isSelected
                    ? 'bg-primary text-primary-foreground scale-105'
                    : 'glass-card hover:bg-secondary/50'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Icon className={`w-8 h-8 mx-auto mb-2 ${isSelected ? '' : 'text-primary'}`} />
                <p className="font-medium text-sm">{category}</p>
                <p className={`text-xs mt-1 ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                  {getCategoryCount(category)} videos
                </p>
              </button>
            );
          })}
        </div>

        {/* Videos Grid */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">
            {selectedCategory === 'All' ? 'All Videos' : selectedCategory}
            <span className="text-muted-foreground font-normal ml-2">
              ({filteredVideos.length})
            </span>
          </h2>
          
          {filteredVideos.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-xl">
              <p className="text-muted-foreground text-lg">No videos found in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredVideos.map((video, index) => (
                <VideoCard key={video.id} video={video} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;

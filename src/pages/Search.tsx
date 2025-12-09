import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import VideoCard from '@/components/VideoCard';
import { getVideos, CATEGORIES, Video } from '@/utils/storage';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [videos, setVideos] = useState<Video[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<Video[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setVideos(getVideos());
  }, []);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const publisher = searchParams.get('publisher') || '';
    setQuery(q);

    let results = videos;

    if (q) {
      results = results.filter(v =>
        v.title.toLowerCase().includes(q.toLowerCase()) ||
        v.description.toLowerCase().includes(q.toLowerCase()) ||
        v.publisher.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (publisher) {
      results = results.filter(v => v.publisher === publisher);
    }

    if (selectedCategory !== 'All') {
      results = results.filter(v => v.category === selectedCategory);
    }

    setFilteredVideos(results);
  }, [searchParams, videos, selectedCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(query ? { q: query } : {});
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Search</h1>
          
          <form onSubmit={handleSearch} className="flex gap-4 max-w-2xl">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search videos, creators..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-12 py-6 bg-secondary/50 border-border/50 focus:border-primary text-lg"
              />
            </div>
            <button
              type="submit"
              className="glow-button px-8 rounded-lg font-medium"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 mb-8 overflow-x-auto scrollbar-hide pb-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span className="text-sm">Filter:</span>
          </div>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Results */}
        <div>
          <p className="text-muted-foreground mb-6">
            {filteredVideos.length} {filteredVideos.length === 1 ? 'result' : 'results'} found
            {query && ` for "${query}"`}
          </p>

          {filteredVideos.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-xl">
              <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No videos found.</p>
              <p className="text-muted-foreground mt-2">Try a different search term or category.</p>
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

export default Search;

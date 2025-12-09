// Video interface
export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  embedUrl: string;
  category: string;
  publisher: string;
  description: string;
  views: number;
  likes: string[];
  comments: Comment[];
  uploadDate: string;
}

export interface Comment {
  user: string;
  text: string;
  date: string;
}

export interface User {
  username: string;
  email: string;
  password: string;
  avatar?: string;
  createdAt: string;
}

export interface Subscriptions {
  [username: string]: string[];
}

// Storage keys
const KEYS = {
  USERS: 'streamvault_users',
  CURRENT_USER: 'streamvault_current_user',
  VIDEOS: 'streamvault_videos',
  SUBSCRIPTIONS: 'streamvault_subscriptions',
};

// User functions
export const getUsers = (): User[] => {
  const data = localStorage.getItem(KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const saveUser = (user: User): boolean => {
  const users = getUsers();
  if (users.find(u => u.email === user.email || u.username === user.username)) {
    return false;
  }
  users.push(user);
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  return true;
};

export const updateUser = (username: string, updates: Partial<User>): boolean => {
  const users = getUsers();
  const index = users.findIndex(u => u.username === username);
  if (index === -1) return false;
  users[index] = { ...users[index], ...updates };
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  return true;
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
};

export const loginUser = (email: string, password: string): User | null => {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    setCurrentUser(user);
    return user;
  }
  return null;
};

export const logoutUser = (): void => {
  setCurrentUser(null);
};

// Video functions
export const getVideos = (): Video[] => {
  const data = localStorage.getItem(KEYS.VIDEOS);
  if (!data) {
    // Initialize with sample videos
    const sampleVideos = getSampleVideos();
    localStorage.setItem(KEYS.VIDEOS, JSON.stringify(sampleVideos));
    return sampleVideos;
  }
  return JSON.parse(data);
};

export const saveVideo = (video: Omit<Video, 'id' | 'views' | 'likes' | 'comments' | 'uploadDate'>): Video => {
  const videos = getVideos();
  const newVideo: Video = {
    ...video,
    id: Date.now().toString(),
    views: 0,
    likes: [],
    comments: [],
    uploadDate: new Date().toISOString().split('T')[0],
  };
  videos.unshift(newVideo);
  localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  return newVideo;
};

export const updateVideo = (id: string, updates: Partial<Video>): boolean => {
  const videos = getVideos();
  const index = videos.findIndex(v => v.id === id);
  if (index === -1) return false;
  videos[index] = { ...videos[index], ...updates };
  localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  return true;
};

export const deleteVideo = (id: string): boolean => {
  const videos = getVideos();
  const filtered = videos.filter(v => v.id !== id);
  localStorage.setItem(KEYS.VIDEOS, JSON.stringify(filtered));
  return filtered.length < videos.length;
};

export const getVideoById = (id: string): Video | undefined => {
  const videos = getVideos();
  return videos.find(v => v.id === id);
};

export const getVideosByPublisher = (publisher: string): Video[] => {
  const videos = getVideos();
  return videos.filter(v => v.publisher === publisher);
};

export const incrementViews = (id: string): void => {
  const videos = getVideos();
  const index = videos.findIndex(v => v.id === id);
  if (index !== -1) {
    videos[index].views += 1;
    localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  }
};

export const toggleLike = (videoId: string, username: string): boolean => {
  const videos = getVideos();
  const index = videos.findIndex(v => v.id === videoId);
  if (index === -1) return false;
  
  const likeIndex = videos[index].likes.indexOf(username);
  if (likeIndex === -1) {
    videos[index].likes.push(username);
  } else {
    videos[index].likes.splice(likeIndex, 1);
  }
  localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  return likeIndex === -1;
};

export const addComment = (videoId: string, comment: Comment): boolean => {
  const videos = getVideos();
  const index = videos.findIndex(v => v.id === videoId);
  if (index === -1) return false;
  
  videos[index].comments.push(comment);
  localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  return true;
};

// Subscription functions
export const getSubscriptions = (): Subscriptions => {
  const data = localStorage.getItem(KEYS.SUBSCRIPTIONS);
  return data ? JSON.parse(data) : {};
};

export const toggleSubscription = (username: string, publisher: string): boolean => {
  const subs = getSubscriptions();
  if (!subs[username]) {
    subs[username] = [];
  }
  
  const index = subs[username].indexOf(publisher);
  if (index === -1) {
    subs[username].push(publisher);
  } else {
    subs[username].splice(index, 1);
  }
  localStorage.setItem(KEYS.SUBSCRIPTIONS, JSON.stringify(subs));
  return index === -1;
};

export const isSubscribed = (username: string, publisher: string): boolean => {
  const subs = getSubscriptions();
  return subs[username]?.includes(publisher) || false;
};

export const getSubscriberCount = (publisher: string): number => {
  const subs = getSubscriptions();
  let count = 0;
  Object.values(subs).forEach(list => {
    if (list.includes(publisher)) count++;
  });
  return count;
};

export const getUserSubscriptions = (username: string): string[] => {
  const subs = getSubscriptions();
  return subs[username] || [];
};

// Sample videos
const getSampleVideos = (): Video[] => [
  {
    id: '1',
    title: 'Epic Mountain Adventure Documentary',
    thumbnail: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Documentary',
    publisher: 'NatureExplorer',
    description: 'Journey through the worlds most breathtaking mountain ranges in this stunning documentary.',
    views: 12453,
    likes: ['user1', 'user2'],
    comments: [
      { user: 'Adventurer', text: 'Absolutely breathtaking views!', date: '2025-01-01' }
    ],
    uploadDate: '2025-01-01',
  },
  {
    id: '2',
    title: 'Future of Technology - AI Revolution',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Technology',
    publisher: 'TechVision',
    description: 'Explore how artificial intelligence is reshaping our world and what the future holds.',
    views: 8921,
    likes: ['user1'],
    comments: [],
    uploadDate: '2025-01-02',
  },
  {
    id: '3',
    title: 'Mastering Gourmet Cooking',
    thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Cooking',
    publisher: 'ChefMaster',
    description: 'Learn professional cooking techniques from world-renowned chefs.',
    views: 5632,
    likes: [],
    comments: [],
    uploadDate: '2025-01-03',
  },
  {
    id: '4',
    title: 'Deep Ocean Mysteries Revealed',
    thumbnail: 'https://images.unsplash.com/photo-1559825481-12a05cc00344?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Documentary',
    publisher: 'OceanWorld',
    description: 'Dive into the unexplored depths of our oceans and discover incredible marine life.',
    views: 15789,
    likes: ['user1', 'user2', 'user3'],
    comments: [
      { user: 'MarineBiologist', text: 'Incredible footage!', date: '2025-01-04' }
    ],
    uploadDate: '2025-01-04',
  },
  {
    id: '5',
    title: 'Urban Photography Masterclass',
    thumbnail: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Education',
    publisher: 'PhotoPro',
    description: 'Master the art of street and urban photography with these pro tips.',
    views: 3421,
    likes: [],
    comments: [],
    uploadDate: '2025-01-05',
  },
  {
    id: '6',
    title: 'Extreme Sports Compilation 2025',
    thumbnail: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&h=450&fit=crop',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    category: 'Sports',
    publisher: 'ExtremeTV',
    description: 'The most thrilling and jaw-dropping extreme sports moments of the year.',
    views: 24567,
    likes: ['user1', 'user2', 'user3', 'user4'],
    comments: [],
    uploadDate: '2025-01-06',
  },
];

// Categories
export const CATEGORIES = [
  'All',
  'Documentary',
  'Technology',
  'Cooking',
  'Education',
  'Sports',
  'Music',
  'Gaming',
  'Entertainment',
  'News',
];

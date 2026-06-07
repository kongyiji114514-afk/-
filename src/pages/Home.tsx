import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Post as PostType } from '@/types';
import { storage } from '@/utils/storage';
import { useAppStore } from '@/store/appStore';
import Navbar from '@/components/Navbar';
import EditPostModal from '@/components/EditPostModal';
import PostDetailModal from '@/components/PostDetailModal';
import { Clock, User as UserIcon, Plus, Eye, Pin, BookOpen, FileText, Vote, Search, Edit, RefreshCw, Bell } from 'lucide-react';

const Home = () => {
  const [currentCategory, setCurrentCategory] = useState<'all' | 'daily' | 'note' | 'vote' | 'lost' | 'notification'>('all');
  const [editingPost, setEditingPost] = useState<PostType | null>(null);
  const [viewingPost, setViewingPost] = useState<PostType | null>(null);
  const { isAuthenticated, user } = useAuth();
  const { posts, loadData, refreshData, setPosts, isLoading, updateOnlineCount } = useAppStore();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // 发送心跳
    const heartbeat = async () => {
      await updateOnlineCount();
    };

    // 立即发送一次
    heartbeat();

    // 每15秒发送一次心跳
    const interval = setInterval(heartbeat, 15000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // 定期刷新数据
    const interval = setInterval(() => {
      refreshData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);

    if (days < 3) {
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      
      if (minutes < 60) return `${minutes}分钟前`;
      if (hours < 24) return `${hours}小时前`;
      return `${days}天前`;
    }
    
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const handleCategoryChange = (category: 'all' | 'daily' | 'note' | 'vote' | 'lost' | 'notification') => {
    setCurrentCategory(category);
  };

  const getCategoryLabel = (category: 'daily' | 'note' | 'vote' | 'lost' | 'notification') => {
    const labels: Record<string, string> = {
      daily: '日常',
      note: '备忘录',
      vote: '投票',
      lost: '失物招领',
      notification: '通知'
    };
    return labels[category] || category;
  };

  const getCategoryIcon = (category: 'daily' | 'note' | 'vote' | 'lost' | 'notification') => {
    switch (category) {
      case 'daily':
        return <BookOpen className="w-4 h-4" />;
      case 'note':
        return <FileText className="w-4 h-4" />;
      case 'vote':
        return <Vote className="w-4 h-4" />;
      case 'lost':
        return <Search className="w-4 h-4" />;
      case 'notification':
        return <Bell className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  const handleVote = async (postId: string, optionId: string) => {
    if (await storage.hasVoted(postId)) {
      return;
    }

    const updatedPosts = posts.map(post => {
      if (post.id === postId && post.voteOptions) {
        const updatedOptions = post.voteOptions.map(opt => {
          if (opt.id === optionId) {
            return { ...opt, count: opt.count + 1 };
          }
          return opt;
        });
        return { ...post, voteOptions: updatedOptions };
      }
      return post;
    });

    await storage.markVoted(postId);
    await setPosts(updatedPosts);
  };

  const handlePostClick = async (post: PostType) => {
    setViewingPost(post);
    
    // 增加帖子浏览数
    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        return { ...p, views: p.views + 1 };
      }
      return p;
    });
    
    await setPosts(updatedPosts);
  };

  const filteredPosts = () => {
    let result = [...posts];
    
    if (currentCategory !== 'all') {
      result = result.filter(post => post.category === currentCategory);
    }
    
    result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    
    return result;
  };

  const handleManualRefresh = async () => {
    await refreshData();
  };

  if (isLoading && posts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar onCategoryChange={handleCategoryChange} currentCategory={currentCategory} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          {isAuthenticated && (
            <Link
              to="/post"
              className="inline-flex items-center space-x-2 px-6 py-3 gradient-bg text-white rounded-xl font-medium hover:opacity-90 transition-opacity card-shadow"
            >
              <Plus className="w-5 h-5" />
              <span>发布新内容</span>
            </Link>
          )}
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleManualRefresh}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>刷新</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts().length === 0 ? (
            <div className="col-span-full text-center py-16 bg-white/90 rounded-2xl card-shadow">
              <p className="text-gray-500 text-lg">
                {currentCategory === 'all' ? '还没有内容，快来发布第一条吧！' : '该分类下还没有内容'}
              </p>
            </div>
          ) : (
            filteredPosts().map((post) => (
              <div
                key={post.id}
                onClick={() => handlePostClick(post)}
                className={`bg-white/95 rounded-2xl p-6 card-shadow hover:shadow-xl transition-all cursor-pointer ${
                  post.isPinned ? 'ring-2 ring-primary' : ''
                }`}
              >
                {post.isPinned && (
                  <div className="flex items-center space-x-2 text-primary text-sm font-medium mb-3">
                    <Pin className="w-4 h-4" />
                    <span>置顶</span>
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-xl font-bold text-gray-800 flex-1 line-clamp-2">{post.title}</h2>
                  {isAuthenticated && user?.id === post.authorId && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingPost(post);
                      }}
                      className="ml-3 p-1.5 text-gray-400 hover:text-primary transition-colors"
                    >
                      <Edit className="w-4.5 h-4.5" />
                    </button>
                  )}
                </div>

                <div className={`flex items-center space-x-2 text-sm mb-3 px-2.5 py-1 rounded-full w-fit ${
                  post.category === 'daily' ? 'text-blue-600 bg-blue-50' :
                  post.category === 'note' ? 'text-green-600 bg-green-50' :
                  post.category === 'vote' ? 'text-purple-600 bg-purple-50' :
                  post.category === 'notification' ? 'text-pink-600 bg-pink-50' :
                  'text-orange-600 bg-orange-50'
                }`}>
                  {getCategoryIcon(post.category)}
                  <span>{getCategoryLabel(post.category)}</span>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                
                {post.image && (
                  <div className="mb-4">
                    <img 
                      src={post.image} 
                      alt={post.title} 
                      className="w-full h-48 object-cover rounded-xl"
                    />
                  </div>
                )}

                {post.category === 'vote' && post.voteOptions && (
                  <div className="mb-4 space-y-2">
                    {post.voteOptions.map((option) => {
                      const totalVotes = post.voteOptions!.reduce((sum, opt) => sum + opt.count, 0);
                      const percentage = totalVotes > 0 ? (option.count / totalVotes) * 100 : 0;

                      return (
                        <div key={option.id} className="space-y-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVote(post.id, option.id);
                            }}
                            className="flex-1 text-left px-3 py-2 rounded-lg transition-all bg-gray-50 text-gray-700 hover:bg-primary hover:text-white"
                          >
                            {option.text}
                          </button>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="gradient-bg h-2 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <div className="text-right text-sm text-gray-500">{option.count}票</div>
                        </div>
                      );
                    })}
                  </div>
                )}
                
                <div className="flex items-center justify-between text-sm text-gray-500 pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1.5">
                      <UserIcon className="w-4 h-4" />
                      <span className="truncate">{post.authorName}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(post.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Eye className="w-4 h-4" />
                    <span>{post.views}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSave={() => refreshData()}
        />
      )}

      {viewingPost && (
        <PostDetailModal
          post={viewingPost}
          onClose={() => setViewingPost(null)}
        />
      )}
    </div>
  );
};

export default Home;

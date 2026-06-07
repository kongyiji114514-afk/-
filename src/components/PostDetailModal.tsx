import { Post } from '@/types';
import { X, Clock, User as UserIcon, Eye, Pin, BookOpen, FileText, Vote, Search, Calendar, Bell } from 'lucide-react';

interface PostDetailModalProps {
  post: Post;
  onClose: () => void;
}

const PostDetailModal = ({ post, onClose }: PostDetailModalProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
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
        return <BookOpen className="w-5 h-5" />;
      case 'note':
        return <FileText className="w-5 h-5" />;
      case 'vote':
        return <Vote className="w-5 h-5" />;
      case 'notification':
        return <Bell className="w-5 h-5" />;
      case 'lost':
        return <Search className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  const getCategoryStyle = (category: string) => {
    switch (category) {
      case 'daily':
        return 'text-blue-600 bg-blue-50';
      case 'note':
        return 'text-green-600 bg-green-50';
      case 'vote':
        return 'text-purple-600 bg-purple-50';
      case 'notification':
        return 'text-pink-600 bg-pink-50';
      case 'lost':
        return 'text-orange-600 bg-orange-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto card-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold gradient-text">帖子详情</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {post.isPinned && (
            <div className="flex items-center space-x-2 text-primary text-sm font-medium">
              <Pin className="w-4 h-4" />
              <span>置顶内容</span>
            </div>
          )}

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className={`flex items-center space-x-2 text-sm px-3 py-1.5 rounded-full ${getCategoryStyle(post.category)}`}>
                {getCategoryIcon(post.category)}
                <span className="font-medium">{getCategoryLabel(post.category)}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-gray-600">
              <UserIcon className="w-5 h-5" />
              <span className="font-medium">{post.authorName}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Calendar className="w-5 h-5" />
              <span>{formatDate(post.createdAt)}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Eye className="w-5 h-5" />
              <span>{post.views} 次浏览</span>
            </div>
          </div>

          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
              {post.content}
            </p>
          </div>

          {post.image && (
            <div className="mt-4">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-auto rounded-xl shadow-lg"
              />
            </div>
          )}

          {post.category === 'vote' && post.voteOptions && (
            <div className="bg-purple-50 rounded-xl p-4 mt-4">
              <h3 className="text-lg font-bold text-purple-800 mb-3 flex items-center space-x-2">
                <Vote className="w-5 h-5" />
                <span>投票选项</span>
              </h3>
              <div className="space-y-3">
                {post.voteOptions.map((option) => {
                  const totalVotes = post.voteOptions!.reduce((sum, opt) => sum + opt.count, 0);
                  const percentage = totalVotes > 0 ? (option.count / totalVotes) * 100 : 0;

                  return (
                    <div key={option.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-purple-900">{option.text}</span>
                        <span className="text-purple-600 font-bold">{option.count}票</span>
                      </div>
                      <div className="w-full bg-purple-200 rounded-full h-3">
                        <div
                          className="bg-purple-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-right text-sm text-purple-700">
                        {percentage.toFixed(1)}%
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-3 border-t border-purple-200">
                <p className="text-purple-800 font-medium">
                  总投票数: {post.voteOptions.reduce((sum, opt) => sum + opt.count, 0)} 票
                </p>
              </div>
            </div>
          )}

          {post.updatedAt && (
            <div className="text-sm text-gray-500 pt-4 border-t">
              最后更新: {formatDate(post.updatedAt)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetailModal;

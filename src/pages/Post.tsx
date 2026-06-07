import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Post as PostType } from '@/types';
import { useAppStore } from '@/store/appStore';
import Navbar from '@/components/Navbar';
import { Send, ArrowLeft, Image as ImageIcon, BookOpen, FileText, Vote, Search, Plus, X, Bell } from 'lucide-react';

const Post = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'daily' | 'note' | 'vote' | 'lost' | 'notification'>('daily');
  const [image, setImage] = useState('');
  const [voteOptions, setVoteOptions] = useState<string[]>(['', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { posts, setPosts } = useAppStore();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('请填写标题和内容');
      return;
    }
    if (category === 'vote') {
      const validOptions = voteOptions.filter(opt => opt.trim() !== '');
      if (validOptions.length < 2) {
        alert('投票至少需要2个选项');
        return;
      }
    }

    setIsSubmitting(true);

    const newPost: PostType = {
      id: Date.now().toString(),
      title: title.trim(),
      content: content.trim(),
      authorId: user!.id,
      authorName: user!.username,
      createdAt: new Date().toISOString(),
      category,
      image: image.trim(),
      views: 0,
      isPinned: false,
      voteOptions: category === 'vote' ? voteOptions.filter(opt => opt.trim() !== '').map((opt, idx) => ({
        id: `opt-${idx}`,
        text: opt.trim(),
        count: 0
      })) : undefined
    };

    await setPosts([...posts, newPost]);
    setTimeout(() => {
      navigate('/');
    }, 500);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addVoteOption = () => {
    setVoteOptions([...voteOptions, '']);
  };

  const removeVoteOption = (index: number) => {
    if (voteOptions.length > 2) {
      setVoteOptions(voteOptions.filter((_, i) => i !== index));
    }
  };

  const updateVoteOption = (index: number, value: string) => {
    const newOptions = [...voteOptions];
    newOptions[index] = value;
    setVoteOptions(newOptions);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回首页</span>
          </button>
          <h1 className="text-3xl font-bold text-white">发布新内容</h1>
        </div>

        <div className="bg-white/95 rounded-2xl p-8 card-shadow">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标题
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all text-lg"
                placeholder="给你的内容起个标题"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                内容
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none min-h-[200px]"
                placeholder="分享你的快乐..."
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                分类
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCategory('daily')}
                  className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    category === 'daily'
                      ? 'gradient-bg text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  disabled={isSubmitting}
                >
                  <BookOpen className="w-5 h-5" />
                  <span>日常</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('note')}
                  className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    category === 'note'
                      ? 'gradient-bg text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  disabled={isSubmitting}
                >
                  <FileText className="w-5 h-5" />
                  <span>备忘录</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('vote')}
                  className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    category === 'vote'
                      ? 'gradient-bg text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  disabled={isSubmitting}
                >
                  <Vote className="w-5 h-5" />
                  <span>投票</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('notification')}
                  className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    category === 'notification'
                      ? 'gradient-bg text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  disabled={isSubmitting}
                >
                  <Bell className="w-5 h-5" />
                  <span>通知</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('lost')}
                  className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    category === 'lost'
                      ? 'gradient-bg text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  disabled={isSubmitting}
                >
                  <Search className="w-5 h-5" />
                  <span>失物招领</span>
                </button>
              </div>
            </div>

            {category === 'vote' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  投票选项
                </label>
                <div className="space-y-3">
                  {voteOptions.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => updateVoteOption(index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder={`选项 ${index + 1}`}
                        disabled={isSubmitting}
                      />
                      {voteOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeVoteOption(index)}
                          className="p-2 text-gray-400 hover:text-red-500"
                          disabled={isSubmitting}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addVoteOption}
                    className="flex items-center justify-center space-x-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600"
                    disabled={isSubmitting}
                  >
                    <Plus className="w-4 h-4" />
                    <span>添加选项</span>
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                图片（可选）
              </label>
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={isSubmitting}
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary transition-colors"
                >
                  <ImageIcon className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">选择图片</span>
                </label>
                {image && (
                  <div className="relative">
                    <img src={image} alt="预览" className="w-full h-48 object-cover rounded-xl" />
                    <button
                      type="button"
                      onClick={() => setImage('')}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                disabled={isSubmitting}
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 gradient-bg text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                disabled={isSubmitting}
              >
                <Send className="w-5 h-5" />
                <span>{isSubmitting ? '发布中...' : '发布'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Post;

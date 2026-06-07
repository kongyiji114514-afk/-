import { useState } from 'react';
import { Post } from '@/types';
import { useAppStore } from '@/store/appStore';
import { X, Image as ImageIcon, Pin, BookOpen, FileText, Vote, Search, Plus, Bell } from 'lucide-react';

interface EditPostModalProps {
  post: Post;
  onClose: () => void;
  onSave: () => void;
}

const EditPostModal = ({ post, onClose, onSave }: EditPostModalProps) => {
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [category, setCategory] = useState<'daily' | 'note' | 'vote' | 'lost' | 'notification'>(post.category);
  const [createdAt, setCreatedAt] = useState(post.createdAt.split('T')[0]);
  const [image, setImage] = useState(post.image || '');
  const [isPinned, setIsPinned] = useState(post.isPinned);
  const [voteOptions, setVoteOptions] = useState<string[]>(
    post.voteOptions ? post.voteOptions.map(opt => opt.text) : ['', '']
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { posts, setPosts } = useAppStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          title: title.trim(),
          content: content.trim(),
          category,
          createdAt: new Date(createdAt).toISOString(),
          updatedAt: new Date().toISOString(),
          image: image.trim(),
          isPinned,
          voteOptions: category === 'vote' ? 
            voteOptions.filter(opt => opt.trim() !== '').map((opt, idx) => {
              const existingOpt = post.voteOptions?.find(o => o.text === opt);
              return {
                id: existingOpt?.id || `opt-${idx}`,
                text: opt.trim(),
                count: existingOpt?.count || 0
              };
            }) : undefined
        };
      }
      return p;
    });

    await setPosts(updatedPosts);
    onSave();
    onClose();
  };

  const handleDelete = async () => {
    if (confirm('确定要删除这条帖子吗？')) {
      await setPosts(posts.filter(p => p.id !== post.id));
      onSave();
      onClose();
    }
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

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'daily':
        return <BookOpen className="w-4 h-4" />;
      case 'note':
        return <FileText className="w-4 h-4" />;
      case 'vote':
        return <Vote className="w-4 h-4" />;
      case 'notification':
        return <Bell className="w-4 h-4" />;
      case 'lost':
        return <Search className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto card-shadow">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold gradient-text">编辑帖子</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none min-h-[150px]"
              placeholder="分享你的快乐..."
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              发布时间
            </label>
            <div className="relative">
              <Pin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={createdAt}
                onChange={(e) => setCreatedAt(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all"
                disabled={isSubmitting}
              />
            </div>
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
                <BookOpen className="w-4 h-4" />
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
                <FileText className="w-4 h-4" />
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
                <Vote className="w-4 h-4" />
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
                <Bell className="w-4 h-4" />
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
                <Search className="w-4 h-4" />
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
                id="edit-image-upload"
                disabled={isSubmitting}
              />
              <label
                htmlFor="edit-image-upload"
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

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isPinned
                  ? 'gradient-bg text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              disabled={isSubmitting}
            >
              <Pin className="w-4 h-4" />
              <span>{isPinned ? '已置顶' : '置顶'}</span>
            </button>
          </div>

          <div className="flex space-x-4 pt-4 border-t">
            <button
              type="button"
              onClick={handleDelete}
              className="px-6 py-3 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors"
              disabled={isSubmitting}
            >
              删除
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 gradient-bg text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostModal;

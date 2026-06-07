import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAppStore } from '@/store/appStore';
import { Home, LogOut, Plus, User, Eye, BookOpen, FileText, Vote, Search, ChevronDown, ChevronUp, Edit, Bell } from 'lucide-react';
import { useState } from 'react';
import UserEditModal from '@/components/UserEditModal';

interface NavbarProps {
  onCategoryChange?: (category: 'all' | 'daily' | 'note' | 'vote' | 'lost' | 'notification') => void;
  currentCategory?: 'all' | 'daily' | 'note' | 'vote' | 'lost' | 'notification';
}

const Navbar = ({ onCategoryChange, currentCategory = 'all' }: NavbarProps) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { onlineCount } = useAppStore();
  const [showIntro, setShowIntro] = useState(true);
  const [showUserEdit, setShowUserEdit] = useState(false);
  const [showIntroEdit, setShowIntroEdit] = useState(false);
  const [introTitle, setIntroTitle] = useState('欢迎来到快乐二小区');
  const [introContent, setIntroContent] = useState('分享生活点滴，记录美好时刻');

  const handleCategoryClick = (category: 'all' | 'daily' | 'note' | 'vote' | 'lost' | 'notification') => {
    if (onCategoryChange) {
      onCategoryChange(category);
    }
  };

  const toggleIntro = () => {
    setShowIntro(!showIntro);
  };

  const handleSaveIntro = () => {
    setShowIntroEdit(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleIntro}
              className="flex items-center space-x-2 px-3 py-2 gradient-bg text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              {showIntro ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold gradient-text">快乐二小区</span>
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full">
              <Eye className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700 font-medium">{onlineCount}</span>
            </div>
            {isAuthenticated && (
              <>
                <Link
                  to="/post"
                  className="flex items-center space-x-2 px-4 py-2 gradient-bg text-white rounded-full font-medium hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-5 h-5" />
                  <span>发布</span>
                </Link>
                <button
                  onClick={() => setShowUserEdit(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                >
                  <User className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-700 font-medium">{user?.username}</span>
                </button>
                <button
                  onClick={logout}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>退出</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div 
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            showIntro ? 'max-h-96 opacity-100 mb-4' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200 relative">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-green-800 mb-2">{introTitle}</h2>
                <p className="text-green-700">{introContent}</p>
              </div>
              {isAuthenticated && (
                <button
                  onClick={() => setShowIntroEdit(true)}
                  className="ml-3 p-2 text-gray-500 hover:text-primary transition-colors"
                >
                  <Edit className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
          showIntro ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleCategoryClick('all')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'all'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>全部</span>
            </button>
            <button
              onClick={() => handleCategoryClick('notification')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'notification'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>通知</span>
            </button>
            <button
              onClick={() => handleCategoryClick('daily')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'daily'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>日常</span>
            </button>
            <button
              onClick={() => handleCategoryClick('note')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'note'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>备忘录</span>
            </button>
            <button
              onClick={() => handleCategoryClick('vote')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'vote'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Vote className="w-4 h-4" />
              <span>投票</span>
            </button>
            <button
              onClick={() => handleCategoryClick('lost')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                currentCategory === 'lost'
                  ? 'gradient-bg text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>失物招领</span>
            </button>
          </div>
        </div>
      </div>

      {showUserEdit && user && (
        <UserEditModal
          user={user}
          onClose={() => setShowUserEdit(false)}
        />
      )}

      {showIntroEdit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 card-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">编辑欢迎区域</h3>
              <button
                onClick={() => setShowIntroEdit(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ChevronUp className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input
                  type="text"
                  value={introTitle}
                  onChange={(e) => setIntroTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                <textarea
                  value={introContent}
                  onChange={(e) => setIntroContent(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowIntroEdit(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveIntro}
                  className="flex-1 px-4 py-2 gradient-bg text-white rounded-lg hover:opacity-90"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Edit2, Check, X, User as UserIcon } from 'lucide-react';

export const ProfileEdit: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [tempName, setTempName] = useState(user?.name || '');
  const [tempAvatar, setTempAvatar] = useState(user?.avatar || '');

  const handleSaveName = () => {
    if (tempName.trim() && user) {
      updateProfile(tempName, user.avatar || '');
      setIsEditingName(false);
    }
  };

  const handleCancelName = () => {
    setTempName(user?.name || '');
    setIsEditingName(false);
  };

  const handleSaveAvatar = () => {
    if (tempAvatar.trim() && user) {
      updateProfile(user.name, tempAvatar);
      setIsEditingAvatar(false);
    }
  };

  const handleCancelAvatar = () => {
    setTempAvatar(user?.avatar || '');
    setIsEditingAvatar(false);
  };

  const generateRandomAvatar = () => {
    const seed = Math.random().toString(36).substring(7);
    setTempAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);
  };

  return (
    <div className="p-6 border-b border-gray-100">
      {/* Avatar Section */}
      <div className="flex items-start gap-3 mb-4">
        <div className="relative group">
          <img 
            src={tempAvatar} 
            alt="Profile" 
            className="w-10 h-10 rounded-full bg-gray-100"
          />
          <button
            onClick={() => setIsEditingAvatar(!isEditingAvatar)}
            className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            title="프로필 사진 변경"
          >
            <Edit2 size={10} />
          </button>
        </div>

        <div className="flex-1">
          {/* Name Section */}
          {isEditingName ? (
            <div className="flex items-center gap-1 mb-1">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="flex-1 px-2 py-1 text-sm font-semibold border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                  if (e.key === 'Escape') handleCancelName();
                }}
              />
              <button onClick={handleSaveName} className="text-green-600 hover:text-green-700">
                <Check size={16} />
              </button>
              <button onClick={handleCancelName} className="text-red-600 hover:text-red-700">
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-1 group/name">
              <p className="font-semibold text-gray-800">{user?.name}</p>
              <button
                onClick={() => {
                  setTempName(user?.name || '');
                  setIsEditingName(true);
                }}
                className="text-gray-400 opacity-0 group-hover/name:opacity-100 transition-opacity"
              >
                <Edit2 size={12} />
              </button>
            </div>
          )}
          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        </div>
      </div>

      {/* Avatar Edit Panel */}
      {isEditingAvatar && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg space-y-2">
          <label className="block text-xs font-medium text-gray-700">프로필 사진 URL</label>
          <input
            type="text"
            value={tempAvatar}
            onChange={(e) => setTempAvatar(e.target.value)}
            className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="https://..."
          />
          <div className="flex gap-2">
            <button
              onClick={generateRandomAvatar}
              className="flex-1 px-2 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              랜덤 생성
            </button>
            <button
              onClick={handleSaveAvatar}
              className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              저장
            </button>
            <button
              onClick={handleCancelAvatar}
              className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

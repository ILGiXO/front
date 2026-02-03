import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Clock, CheckCircle2, Circle, Check } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { boards, tasks, addBoard, isLoading, allUsers } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const filteredBoards = boards.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBoardStats = (boardId: string) => {
    const boardTasks = tasks.filter(t => t.boardId === boardId);
    const completed = boardTasks.filter(t => t.status === 'Done').length;
    const pending = boardTasks.filter(t => t.status !== 'Done').length;
    return { completed, pending, total: boardTasks.length };
  };

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle) return;
    addBoard(newBoardTitle, newBoardDesc, selectedMembers);
    setIsModalOpen(false);
    setNewBoardTitle('');
    setNewBoardDesc('');
    setSelectedMembers([]);
  };

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      {/* Search & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
          <p className="text-gray-500">모든 칸반 보드를 한눈에 관리하세요</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="보드 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
          >
            <Plus size={18} />
            새 보드
          </button>
        </div>
      </div>

      {/* Recommended / Recent Section */}
      <div className="mb-10">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Clock size={20} className="text-blue-500" />
          최근 보드
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBoards.map(board => {
            const stats = getBoardStats(board.id);
            return (
              <div 
                key={board.id}
                onClick={() => navigate(`/board/${board.id}`)}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">{board.title}</h3>
                </div>
                <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">{board.description}</p>
                
                <div className="flex items-center justify-between mt-auto">
                   <div className="flex -space-x-2 overflow-hidden">
                    {board.members && board.members.length > 0 ? (
                      <>
                        {board.members.slice(0, 3).map(memberId => {
                          const member = allUsers.find(u => u.id === memberId);
                          if (!member) return null;
                          return (
                            <img 
                              key={member.id}
                              className="inline-block h-6 w-6 rounded-full ring-2 ring-white"
                              src={member.avatar}
                              alt={member.name}
                              title={member.name}
                            />
                          );
                        })}
                        {board.members.length > 3 && (
                          <div className="flex items-center justify-center h-6 w-6 rounded-full ring-2 ring-white bg-gray-100 text-[10px] font-medium text-gray-600">
                            +{board.members.length - 3}
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">멤버 없음</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm border-t border-gray-100 pt-4 mt-4">
                  <div className="flex items-center gap-1.5 text-orange-600">
                    <Circle size={16} fill="currentColor" className="text-orange-100" />
                    <span className="font-medium">{stats.pending}</span>
                    <span className="text-gray-400 font-normal">미해결</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-green-600">
                    <CheckCircle2 size={16} />
                    <span className="font-medium">{stats.completed}</span>
                    <span className="text-gray-400 font-normal">완료</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Add New Placeholder */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors bg-gray-50/50 hover:bg-blue-50/30 min-h-[180px]"
          >
            <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-3 shadow-sm">
              <Plus size={24} />
            </div>
            <span className="font-medium">새 보드 만들기</span>
          </button>
        </div>
      </div>

      {/* Create Board Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">새 칸반 보드 생성</h2>
              <form onSubmit={handleCreateBoard} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">보드 이름</label>
                  <input
                    type="text"
                    value={newBoardTitle}
                    onChange={(e) => setNewBoardTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="예: 마케팅 프로젝트"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">설명</label>
                  <textarea
                    value={newBoardDesc}
                    onChange={(e) => setNewBoardDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="프로젝트에 대한 간단한 설명"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">팀원 초대</label>
                  <div className="border border-gray-200 rounded-lg p-3 max-h-40 overflow-y-auto custom-scrollbar">
                    {allUsers.map(user => (
                      <div 
                        key={user.id}
                        onClick={() => toggleMember(user.id)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                          selectedMembers.includes(user.id) 
                            ? 'bg-blue-50 border border-blue-100' 
                            : 'hover:bg-gray-50 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full bg-gray-200" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                        {selectedMembers.includes(user.id) && (
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white">
                            <Check size={14} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-right">
                    {selectedMembers.length}명 선택됨
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    생성하기
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { ProfileEdit } from './ProfileEdit';
import { 
  LayoutDashboard, 
  LogOut, 
  Star, 
  User, 
  Clock, 
  Search, 
  Bell, 
  Menu,
  X,
  History,
  KanbanSquare
} from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { activities, tasks } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const myTasksCount = tasks.filter(t => t.assignee === user?.name && t.status !== 'Done').length;
  const favoriteTasks = tasks.filter(t => t.isFavorite);
  const recentActivities = activities.slice(0, 5); // Last 5 activities

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-gray-100">
            <KanbanSquare className="text-blue-600 mr-2" size={24} />
            <span className="text-xl font-bold text-gray-800">Kanban-Flow</span>
            <button 
              className="ml-auto lg:hidden text-gray-500"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          {/* User Profile */}
          <ProfileEdit />

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
            
            {/* Main Menu */}
            <div>
              <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">메뉴</p>
              <nav className="space-y-1">
                <button 
                  onClick={() => navigate('/')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    location.pathname === '/' 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <LayoutDashboard size={18} />
                  대시보드
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <User size={18} />
                    나에게 할당된 업무
                  </div>
                  {myTasksCount > 0 && (
                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">
                      {myTasksCount}
                    </span>
                  )}
                </button>
              </nav>
            </div>

            {/* Favorite Tasks */}
            <div>
              <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">즐겨찾기 업무</p>
              <div className="space-y-1 px-3">
                {favoriteTasks.length === 0 ? (
                  <p className="text-xs text-gray-400">즐겨찾기된 업무가 없습니다.</p>
                ) : (
                  favoriteTasks.slice(0, 5).map(task => (
                    <div key={task.id} className="text-xs text-gray-600 truncate py-1.5 flex items-center gap-2 hover:bg-gray-50 rounded px-2 -mx-2 transition-colors">
                      <Star size={12} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
                      <span className="flex-1 truncate">{task.title}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        task.priority === 'High' ? 'bg-red-100 text-red-600' :
                        task.priority === 'Medium' ? 'bg-orange-100 text-orange-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut size={18} />
              로그아웃
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:hidden">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <Menu size={24} />
          </button>
          <span className="font-bold text-gray-800">Kanban-Flow</span>
          <div className="w-6" /> {/* Spacer */}
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-gray-100 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
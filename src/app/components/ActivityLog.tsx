import React from 'react';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Clock, Activity as ActivityIcon } from 'lucide-react';
import { useParams } from 'react-router-dom';

export const ActivityLog: React.FC = () => {
  const { activities } = useData();
  const { boardId } = useParams<{ boardId: string }>();

  // Filter activities for the current board
  const boardActivities = activities.filter(a => a.boardId === boardId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
        <ActivityIcon size={18} className="text-gray-500" />
        <h3 className="font-semibold text-gray-700">활동 로그</h3>
      </div>
      
      <div className="max-h-60 overflow-y-auto p-4 custom-scrollbar">
        {boardActivities.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">아직 기록된 활동이 없습니다.</p>
        ) : (
          <div className="space-y-4">
            {boardActivities.map((activity) => (
              <div key={activity.id} className="flex gap-3 text-sm">
                <div className={`
                  w-2 h-2 mt-1.5 rounded-full shrink-0
                  ${activity.action === 'created' ? 'bg-green-500' : ''}
                  ${activity.action === 'updated' ? 'bg-blue-500' : ''}
                  ${activity.action === 'moved' ? 'bg-orange-500' : ''}
                  ${activity.action === 'deleted' ? 'bg-red-500' : ''}
                  ${activity.action === 'joined' ? 'bg-purple-500' : ''}
                `} />
                <div className="flex-1">
                  <p className="text-gray-700">
                    <span className="font-semibold">{activity.userName}</span>: {activity.details}
                  </p>
                  <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                    <Clock size={10} />
                    {format(new Date(activity.timestamp), 'yyyy.MM.dd HH:mm:ss', { locale: ko })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

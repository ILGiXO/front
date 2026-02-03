import React from 'react';
import { Priority } from '../types';
import { Filter, X } from 'lucide-react';

interface FilterBarProps {
  assigneeFilter: string;
  setAssigneeFilter: (value: string) => void;
  priorityFilter: Priority | 'All';
  setPriorityFilter: (value: Priority | 'All') => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  assigneeFilter,
  setAssigneeFilter,
  priorityFilter,
  setPriorityFilter,
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-6 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2 text-gray-500 font-medium">
        <Filter size={18} />
        <span>필터</span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="담당자 검색..."
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-1">
        {(['All', 'High', 'Medium', 'Low'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPriorityFilter(p)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              priorityFilter === p
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {p === 'All' ? '전체' : p}
          </button>
        ))}
      </div>

      {(assigneeFilter || priorityFilter !== 'All') && (
        <button
          onClick={() => {
            setAssigneeFilter('');
            setPriorityFilter('All');
          }}
          className="ml-auto flex items-center gap-1 text-gray-400 hover:text-gray-600 text-xs"
        >
          <X size={14} />
          <span>초기화</span>
        </button>
      )}
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { Task, ColumnType } from '../types';
import { PencilIcon, UserIcon, EllipsisVerticalIcon, TrashIcon } from './icons';

interface TaskCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onAssignClick: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: ColumnType) => void;
  onEditTask: (task: Task) => void;
  onRequestDelete: (taskId: string) => void;
}

const statusOptions = Object.values(ColumnType).filter(s => s !== ColumnType.OTHER);

const TaskCard: React.FC<TaskCardProps> = ({ task, onDragStart, onAssignClick, onStatusChange, onEditTask, onRequestDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      className="bg-white p-3 mb-3 rounded-lg shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-indigo-300 transition-all duration-200 group relative"
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-gray-800 pr-2 leading-tight cursor-pointer hover:underline" onClick={() => onEditTask(task)}>{task.title}</h4>
        <div className="relative flex-shrink-0" ref={menuRef}>
          <button 
            onClick={() => setMenuOpen(!menuOpen)} 
            className="text-gray-400 hover:text-indigo-600"
            aria-label="خيارات المهمة"
          >
            <EllipsisVerticalIcon className="w-5 h-5" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
              <div className="py-1">
                <span className="block px-4 py-2 text-sm text-gray-500">تغيير الحالة:</span>
                {statusOptions.map(status => (
                  <button
                    key={status}
                    onClick={() => {
                      onStatusChange(task.id, status);
                      setMenuOpen(false);
                    }}
                    className="w-full text-right block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {status}
                  </button>
                ))}
                 <div className="border-t my-1"></div>
                  <button
                    onClick={() => {
                      onRequestDelete(task.id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-right block px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <TrashIcon className="w-4 h-4" />
                    <span>حذف المهمة</span>
                  </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {task.notes && <p className="text-sm text-gray-600 mb-3">{task.notes}</p>}

      <div className="flex items-center justify-between text-sm text-gray-500 mt-3 pt-3 border-t">
        {task.timeSpent ? (
          <span className="font-mono text-xs">الوقت: {task.timeSpent}</span>
        ) : <div />}
        <button 
          onClick={() => onAssignClick(task.id)} 
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-indigo-600 flex-shrink-0"
          aria-label="تعيين موظف"
        >
          <PencilIcon className="w-4 h-4" />
        </button>
      </div>

      {task.assignee && (
        <div className="flex items-center gap-2 pt-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-gray-500"/>
            </div>
            <span className="text-sm font-medium text-gray-700">{task.assignee}</span>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
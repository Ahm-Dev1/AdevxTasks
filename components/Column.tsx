import React from 'react';
import { Task, ColumnType } from '../types';
import TaskCard from './TaskCard';

interface ColumnProps {
  columnId: ColumnType;
  title: string;
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, columnId: ColumnType) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onAssignClick: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: ColumnType) => void;
  onEditTask: (task: Task) => void;
  onRequestDelete: (taskId: string) => void;
  isDraggingOver: boolean;
}

const Column: React.FC<ColumnProps> = ({ 
  columnId, title, tasks, onDragStart, onDrop, onDragOver, onAssignClick, onStatusChange, onEditTask, onRequestDelete, isDraggingOver 
}) => {
  const getBackgroundColor = () => {
    const colors: { [key: string]: string } = {
        [ColumnType.UNASSIGNED]: 'bg-red-50',
        [ColumnType.IN_PROGRESS]: 'bg-blue-50',
        [ColumnType.ON_HOLD]: 'bg-yellow-50',
        [ColumnType.RESOLVED]: 'bg-green-50',
        [ColumnType.OTHER]: 'bg-gray-50'
    };
    return colors[title] || 'bg-gray-50';
  };

  const getHeaderColor = () => {
    const colors: { [key:string]: string } = {
        [ColumnType.UNASSIGNED]: 'border-red-500',
        [ColumnType.IN_PROGRESS]: 'border-blue-500',
        [ColumnType.ON_HOLD]: 'border-yellow-500',
        [ColumnType.RESOLVED]: 'border-green-500',
        [ColumnType.OTHER]: 'border-gray-500'
    };
    return colors[title] || 'border-gray-500';
  };

  return (
    <div
      className={`w-full md:w-[320px] md:flex-shrink-0 rounded-xl shadow-sm ${getBackgroundColor()} flex flex-col max-h-[calc(100vh-20rem)]`}
      onDrop={(e) => onDrop(e, columnId)}
      onDragOver={onDragOver}
    >
      <div className={`p-4 border-t-4 ${getHeaderColor()} rounded-t-xl flex-shrink-0`}>
        <h3 className="text-lg font-bold text-gray-700 flex justify-between items-center">
          {title}
          <span className="text-sm font-medium bg-gray-200 text-gray-600 rounded-full px-3 py-1">
            {tasks.length}
          </span>
        </h3>
      </div>
      <div className={`p-2 overflow-y-auto transition-colors duration-300 ${isDraggingOver ? 'bg-gray-200/50' : ''}`}>
        {tasks.map((task) => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onDragStart={onDragStart} 
            onAssignClick={onAssignClick}
            onStatusChange={onStatusChange}
            onEditTask={onEditTask}
            onRequestDelete={onRequestDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default Column;
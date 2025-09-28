import React, { useState, useEffect, useRef } from 'react';
import { Client, ColumnType, Task } from '../types';
import { INITIAL_CLIENTS, EMPLOYEES, VISIBLE_COLUMNS, DEFAULT_COLORS } from '../constants';
import Column from './Column';
import TaskModal from './AddTaskModal';
import AssigneeModal from './AssigneeModal';
import AddClientModal from './AddClientModal';
import ConfirmationModal from './ConfirmationModal';
import ColorPicker from './ColorPicker';
import { PlusIcon, ChevronDownIcon, SearchIcon, TrashIcon, PaintBrushIcon } from './icons';

const KanbanBoard: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const savedData = localStorage.getItem('kanbanBoardClients');
      return savedData ? JSON.parse(savedData) : INITIAL_CLIENTS;
    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
      return INITIAL_CLIENTS;
    }
  });
  
  const [expandedClients, setExpandedClients] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    (INITIAL_CLIENTS || []).forEach(c => initial[c.id] = true);
    return initial;
  });

  const [showResolved, setShowResolved] = useState<Record<string, boolean>>({});
  const [draggedItem, setDraggedItem] = useState<{ taskId: string; sourceClientId: string } | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<{ columnId: ColumnType; clientId: string } | null>(null);
  
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [initialClientIdForNewTask, setInitialClientIdForNewTask] = useState<string | undefined>(undefined);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [assignModalState, setAssignModalState] = useState<{ isOpen: boolean; taskId: string | null }>({
    isOpen: false,
    taskId: null,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  
  const [colorPickerState, setColorPickerState] = useState<{ isOpen: boolean; clientId: string | null; position: { top: number, left: number } }>({ isOpen: false, clientId: null, position: {top: 0, left: 0} });
  const colorPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('kanbanBoardClients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (colorPickerState.isOpen && colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
            setColorPickerState(prev => ({ ...prev, isOpen: false }));
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [colorPickerState.isOpen]);
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string, sourceClientId: string) => {
    setDraggedItem({ taskId, sourceClientId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, columnId: ColumnType, clientId: string) => {
    e.preventDefault();
    if (!dragOverColumn || dragOverColumn.columnId !== columnId || dragOverColumn.clientId !== clientId) {
      setDragOverColumn({ columnId, clientId });
    }
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetColumnId: ColumnType, targetClientId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.sourceClientId !== targetClientId) {
        setDraggedItem(null);
        setDragOverColumn(null);
        return;
    };
    
    handleUpdateTaskStatus(draggedItem.taskId, targetColumnId);
    setDraggedItem(null);
    setDragOverColumn(null);
  };
  
  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverColumn(null);
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: ColumnType) => {
     setClients(prevClients => 
        prevClients.map(client => ({
            ...client,
            tasks: client.tasks.map(task => 
                task.id === taskId ? { ...task, status: newStatus } : task
            )
        }))
     );
  };
  
  const handleSaveTask = (taskData: Omit<Task, 'id' | 'assignee'> & { id?: string, clientId: string }) => {
    const { clientId, ...rest } = taskData;
    if (rest.id) {
        setClients(prevClients => prevClients.map(client => ({
            ...client,
            tasks: client.tasks.map(task => 
                task.id === rest.id ? { ...task, ...rest } : task
            )
        })));
    } else {
        const newTask: Task = { 
            ...rest,
            id: `task-${Date.now()}`,
        };
        setClients(prevClients => prevClients.map(client => {
            if (client.id === clientId) {
                return { ...client, tasks: [...client.tasks, newTask] };
            }
            return client;
        }));
    }
  };

  const requestTaskDeletion = (taskId: string) => {
    const task = clients.flatMap(c => c.tasks).find(t => t.id === taskId);
    if (task) {
      setTaskToDelete(task);
    }
  };
  
  const handleConfirmDeleteTask = () => {
    if (!taskToDelete) return;
    setClients(prevClients => 
        prevClients.map(client => ({
            ...client,
            tasks: client.tasks.filter(task => task.id !== taskToDelete.id)
        }))
    );
    setTaskToDelete(null);
  };

  const handleAddClient = (name: string) => {
    const newClient: Client = {
        id: `client-${Date.now()}`,
        name,
        tasks: [],
    };
    setClients(prev => [...prev, newClient]);
    setExpandedClients(prev => ({ ...prev, [newClient.id]: true }));
  };
  
  const handleConfirmDeleteClient = () => {
    if (!clientToDelete) return;
    setClients(prev => prev.filter(c => c.id !== clientToDelete.id));
    setClientToDelete(null);
  };

  const handleOpenTaskModalForEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };
  
  const handleOpenTaskModalForCreate = (clientId?: string) => {
    setTaskToEdit(null);
    setInitialClientIdForNewTask(clientId);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
    setInitialClientIdForNewTask(undefined);
  };

  const handleOpenAssignModal = (taskId: string) => setAssignModalState({ isOpen: true, taskId });
  const handleCloseAssignModal = () => setAssignModalState({ isOpen: false, taskId: null });

  const handleSaveAssignee = (assignee: string) => {
    if (!assignModalState.taskId) return;
    setClients(prevClients => prevClients.map(client => ({
      ...client,
      tasks: client.tasks.map(task => 
        task.id === assignModalState.taskId ? { ...task, assignee } : task
      ),
    })));
    handleCloseAssignModal();
  };
  
  const handleOpenColorPicker = (event: React.MouseEvent, clientId: string) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    setColorPickerState({
        isOpen: true,
        clientId,
        position: { top: rect.bottom + window.scrollY + 8, left: rect.left + window.scrollX - 100 },
    });
  };

  const handleColorChange = (clientId: string, color: string) => {
    setClients(prev => prev.map(c => c.id === clientId ? {...c, color} : c));
    setColorPickerState(prev => ({ ...prev, isOpen: false }));
  };
  
  const taskToAssign = clients.flatMap(c => c.tasks).find(t => t.id === assignModalState.taskId);

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-600 hidden sm:block">لوحة مهام العملاء</h2>
        <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsClientModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 w-full"
            >
              <PlusIcon className="w-5 h-5" />
              <span>عميل جديد</span>
            </button>
            <button
              onClick={() => handleOpenTaskModalForCreate()}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 w-full"
            >
              <PlusIcon className="w-5 h-5" />
              <span>مهمة جديدة</span>
            </button>
        </div>
      </div>

      <div className="relative mb-8 max-w-lg mx-auto sm:mx-0">
          <input
              type="text"
              placeholder="ابحث عن عميل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-10 py-2 border border-gray-300 bg-white text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      </div>

      <div onDragEnd={handleDragEnd}>
        {filteredClients.map((client, index) => {
          const isExpanded = expandedClients[client.id] ?? true;
          const resolvedVisible = showResolved[client.id] ?? false;
          const columnsToDisplay = resolvedVisible ? [...VISIBLE_COLUMNS, ColumnType.RESOLVED] : VISIBLE_COLUMNS;
          const clientColor = client.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length];

          return (
            <div key={client.id} className="rounded-xl shadow-sm mb-8 transition-colors duration-300" style={{ backgroundColor: clientColor }}>
              <div 
                className="flex justify-between items-center cursor-pointer p-4" 
                onClick={() => setExpandedClients(prev => ({...prev, [client.id]: !isExpanded}))}
              >
                <h2 className="text-2xl font-bold text-slate-700">{client.name}</h2>
                <div className='flex items-center gap-4'>
                    <span className='text-sm font-medium bg-black/5 text-slate-600 rounded-full px-3 py-1'>
                        {client.tasks.filter(t => t.status !== ColumnType.RESOLVED).length} مهام نشطة
                    </span>
                     <button
                        onClick={(e) => handleOpenColorPicker(e, client.id)}
                        className="text-gray-400 hover:text-indigo-600 p-1 rounded-full transition-colors"
                        aria-label={`تغيير لون العميل ${client.name}`}
                    >
                        <PaintBrushIcon className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setClientToDelete(client);
                        }}
                        className="text-gray-400 hover:text-red-600 p-1 rounded-full transition-colors"
                        aria-label={`حذف العميل ${client.name}`}
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                    <ChevronDownIcon className={`w-6 h-6 text-slate-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </div>
              
              {isExpanded && (
                <div className="p-4 pt-0">
                    <div className="flex justify-between items-center mb-4 border-t border-black/10 pt-4">
                      <button
                        onClick={() => setShowResolved(prev => ({...prev, [client.id]: !resolvedVisible}))}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        {resolvedVisible ? 'إخفاء المهام المكتملة' : 'إظهار المهام المكتملة'}
                      </button>
                       <button
                            onClick={() => handleOpenTaskModalForCreate(client.id)}
                            className="flex items-center gap-1 text-sm px-3 py-1.5 bg-white/70 border border-slate-300 text-slate-600 rounded-md hover:bg-white transition-colors"
                        >
                            <PlusIcon className="w-4 h-4" />
                            <span>مهمة</span>
                        </button>
                    </div>
                  <div className="flex flex-col md:flex-row gap-4 md:overflow-x-auto pb-4">
                    {columnsToDisplay.map(columnId => (
                      <Column
                        key={columnId}
                        columnId={columnId}
                        title={columnId}
                        tasks={client.tasks.filter(task => task.status === columnId)}
                        onDragStart={(e, taskId) => handleDragStart(e, taskId, client.id)}
                        onDrop={(e, colId) => handleDrop(e, colId, client.id)}
                        onDragOver={(e) => handleDragOver(e, columnId, client.id)}
                        onAssignClick={handleOpenAssignModal}
                        onStatusChange={handleUpdateTaskStatus}
                        onEditTask={handleOpenTaskModalForEdit}
                        onRequestDelete={requestTaskDeletion}
                        isDraggingOver={dragOverColumn?.clientId === client.id && dragOverColumn?.columnId === columnId}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={handleCloseTaskModal}
        onSave={handleSaveTask}
        clients={clients}
        taskToEdit={taskToEdit}
        initialClientId={initialClientIdForNewTask}
      />

      {taskToAssign && (
        <AssigneeModal 
          isOpen={assignModalState.isOpen}
          onClose={handleCloseAssignModal}
          onSave={handleSaveAssignee}
          employees={EMPLOYEES}
          currentTaskTitle={taskToAssign.title}
          currentAssignee={taskToAssign.assignee}
        />
      )}

      <AddClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onAddClient={handleAddClient}
      />

      <ConfirmationModal 
        isOpen={!!clientToDelete}
        onClose={() => setClientToDelete(null)}
        onConfirm={handleConfirmDeleteClient}
        title="تأكيد حذف العميل"
        message={`هل أنت متأكد من رغبتك في حذف العميل "${clientToDelete?.name}"؟ سيتم حذف جميع المهام المرتبطة به بشكل نهائي.`}
      />

      <ConfirmationModal 
        isOpen={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDeleteTask}
        title="تأكيد حذف المهمة"
        message={`هل أنت متأكد من رغبتك في حذف مهمة "${taskToDelete?.title}"؟ لا يمكن التراجع عن هذا الإجراء.`}
      />
      
      {colorPickerState.isOpen && colorPickerState.clientId && (
        <div ref={colorPickerRef} className="absolute z-20" style={colorPickerState.position}>
            <ColorPicker
              colors={DEFAULT_COLORS}
              currentColor={clients.find(c => c.id === colorPickerState.clientId)?.color || ''}
              onColorSelect={(color) => handleColorChange(colorPickerState.clientId!, color)}
            />
        </div>
      )}
    </>
  );
};

export default KanbanBoard;

// src/App.tsx
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  sortableKeyboardCoordinates,
  arrayMove,
} from '@dnd-kit/sortable';

// Firebase importları
import type { Auth } from 'firebase/auth'; 
import type { Firestore } from 'firebase/firestore'; 
import { signOut } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'; 

// Bileşen importları
import Board from './components/Board';
import Column from './components/Column';
import TaskCard from './components/TaskCard';
import TaskFormModal from './components/TaskFormModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import type { AppData, Board as BoardType, Column as ColumnType, Task } from './types';

const queryClient = new QueryClient();

const initialTasks: { [key: string]: Task } = {
  'task-1': { id: 'task-1', title: 'Proje Planını Hazırla', description: 'Gereksinimleri ve zaman çizelgesini belirle.', dueDate: '2025-08-01', assignedTo: 'Mehmet' },
  'task-2': { id: 'task-2', title: 'React Bileşenlerini Oluştur', description: 'Ana UI bileşenlerini kodla.', assignedTo: 'Ayşe' },
  'task-3': { id: 'task-3', title: 'API Entegrasyonu Yap', description: 'Backend ile veri alışverişini sağla.', dueDate: '2025-08-15' },
  'task-4': { id: 'task-4', title: 'Testleri Yaz', description: 'Uygulama için birim ve entegrasyon testleri.', assignedTo: 'Mehmet' },
  'task-5': { id: 'task-5', title: 'Dokümantasyonu Güncelle', description: 'Kullanım kılavuzunu ve teknik dokümanı hazırla.' },
};

const initialColumns: { [key: string]: ColumnType } = {
  'column-1': { id: 'column-1', title: 'Yapılacaklar', taskIds: ['task-1', 'task-2'] },
  'column-2': { id: 'column-2', title: 'Devam Ediyor', taskIds: ['task-3'] },
  'column-3': { id: 'column-3', title: 'Tamamlandı', taskIds: ['task-4', 'task-5'] },
};

const initialBoard: BoardType = {
  id: 'board-1',
  title: 'Ana Proje Panosu',
  columnIds: ['column-1', 'column-2', 'column-3'],
  columns: initialColumns,
  tasks: initialTasks,
};

const initialAppData: AppData = {
  boards: {
    'board-1': initialBoard,
  },
  activeBoardId: 'board-1',
};


interface AppProps {
  db: Firestore;
  auth: Auth;
  userId: string;
  isAuthReady: boolean;
  appId: string;
}

const App: React.FC<AppProps> = ({ auth, userId }) => {
  const [appData, setAppData] = useState<AppData>(initialAppData);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null);

  const activeBoard = appData.activeBoardId ? appData.boards[appData.activeBoardId] : null;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return setActiveId(null);

    const activeIdString = active.id as string;
    const overIdString = over.id as string;

    const isDraggingTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (activeBoard && isDraggingTask) {
      const activeTaskColumnId = Object.values(activeBoard.columns).find(col => col.taskIds.includes(activeIdString))?.id;

      if (isOverTask) {
        const overTaskColumnId = Object.values(activeBoard.columns).find(col => col.taskIds.includes(overIdString))?.id;
        if (!activeTaskColumnId || !overTaskColumnId) return;

        if (activeTaskColumnId === overTaskColumnId) {
          setAppData(prev => {
            const currentBoard = { ...prev.boards[prev.activeBoardId!] };
            const column = { ...currentBoard.columns[activeTaskColumnId] };
            column.taskIds = arrayMove(column.taskIds, column.taskIds.indexOf(activeIdString), column.taskIds.indexOf(overIdString));
            currentBoard.columns[activeTaskColumnId] = column;
            return { ...prev, boards: { ...prev.boards, [prev.activeBoardId!]: currentBoard } };
          });
        } else {
          setAppData(prev => {
            const board = { ...prev.boards[prev.activeBoardId!] };
            const source = { ...board.columns[activeTaskColumnId!] };
            const dest = { ...board.columns[overTaskColumnId!] };

            source.taskIds = source.taskIds.filter(id => id !== activeIdString);
            dest.taskIds.splice(dest.taskIds.indexOf(overIdString), 0, activeIdString);

            board.columns[activeTaskColumnId!] = source;
            board.columns[overTaskColumnId!] = dest;
            return { ...prev, boards: { ...prev.boards, [prev.activeBoardId!]: board } };
          });
        }
      } else if (isOverColumn) {
        const targetColumnId = overIdString;
        if (targetColumnId === activeTaskColumnId) return;

        setAppData(prev => {
          const board = { ...prev.boards[prev.activeBoardId!] };
          const source = { ...board.columns[activeTaskColumnId!] };
          const dest = { ...board.columns[targetColumnId] };

          source.taskIds = source.taskIds.filter(id => id !== activeIdString);
          dest.taskIds.push(activeIdString);

          board.columns[activeTaskColumnId!] = source;
          board.columns[targetColumnId] = dest;
          return { ...prev, boards: { ...prev.boards, [prev.activeBoardId!]: board } };
        });
      }
    }
    setActiveId(null);
  };

  const handleDragCancel = () => setActiveId(null);

  const handleSaveTask = (task: Task) => {
    setAppData(prev => {
      const board = { ...prev.boards[prev.activeBoardId!] };
      board.tasks[task.id] = task;
      if (!Object.values(board.columns).some(col => col.taskIds.includes(task.id))) {
        board.columns[board.columnIds[0]].taskIds.push(task.id);
      }
      return { ...prev, boards: { ...prev.boards, [prev.activeBoardId!]: board } };
    });
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleDeleteTaskRequest = (taskId: string) => {
    setTaskToDeleteId(taskId);
    setIsDeleteConfirmModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!taskToDeleteId || !activeBoard) return;

    setAppData(prev => {
      const board = { ...prev.boards[prev.activeBoardId!] };
      delete board.tasks[taskToDeleteId];
      for (const column of Object.values(board.columns)) {
        column.taskIds = column.taskIds.filter(id => id !== taskToDeleteId);
      }
      return { ...prev, boards: { ...prev.boards, [prev.activeBoardId!]: board } };
    });

    setIsDeleteConfirmModalOpen(false);
    setTaskToDeleteId(null);
  };


  const handleSignOut = async () => {
    try {
      await signOut(auth);
      console.log('Başarıyla çıkış yapıldı.');
     

    } catch (error: any) {
      console.error('Çıkış yaparken hata oluştu:', error);
   
    }
  };

  const activeTask = activeId && activeBoard?.tasks[activeId] || null;
  const activeColumn = activeId && activeBoard?.columns[activeId] || null;

  return (
    <QueryClientProvider client={queryClient}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {activeBoard?.title || 'Görev Panosu'}
            </h1>
            <div className="flex items-center space-x-4">
              <p className="text-sm text-gray-600">Kullanıcı: <span className="font-mono text-blue-500 break-all">{userId}</span></p>
              <button
                onClick={handleSignOut}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-colors duration-200"
              >
                Çıkış Yap
              </button>
            </div>
          </div>

          <div className="flex justify-center mb-6">
            <button
              onClick={() => { setTaskToEdit(null); setIsModalOpen(true); }}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-colors duration-200 flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Yeni Görev Ekle
            </button>
          </div>
          <div className="flex justify-center">
            {activeBoard ? (
              <Board
                board={activeBoard}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTaskRequest}
              />
            ) : <p className="text-center text-gray-600">Henüz aktif bir pano bulunamadı.</p>}
          </div>
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskCard task={activeTask} onClick={() => {}} onDelete={() => {}} />
          ) : activeColumn ? (
            <Column
              column={activeColumn}
              tasks={Object.values(activeBoard!.tasks).filter(task => activeColumn.taskIds.includes(task.id))}
              onEditTask={() => {}}
              onDeleteTask={() => {}}
            />
          ) : null}
        </DragOverlay>

        <TaskFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
          initialTask={taskToEdit}
        />

        <DeleteConfirmModal
          isOpen={isDeleteConfirmModalOpen}
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteConfirmModalOpen(false)}
          taskTitle={taskToDeleteId && activeBoard?.tasks[taskToDeleteId]?.title || ''}
        />
      </DndContext>
    </QueryClientProvider>
  );
}

export default App;

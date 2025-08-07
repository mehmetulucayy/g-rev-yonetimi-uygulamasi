// src/components/TaskCard.tsx
import React from 'react';
import type { Task } from '../types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskCardProps {
  task: Task;
  onClick: () => void; // Karta tıklama için (düzenleme)
  onDelete: () => void; // Silme butonu için
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 0,
    boxShadow: isDragging ? '0px 8px 16px rgba(0, 0, 0, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Kartın onClick olayının tetiklenmesini engeller
    console.log('Silme butonu tıklandı! Görev ID:', task.id); // Test için konsol çıktısı
    onDelete();
  };

  return (
    <div
      ref={setNodeRef} 
      style={style}

      {...attributes}
      
      onClick={onClick} 
      className="bg-white p-4 rounded-lg shadow-sm mb-3 border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer relative group"
    >
      {/* Sürükleme kolu olarak h3 başlığını kullanıyoruz */}
      <h3
        className="text-lg font-semibold text-gray-800 mb-1 cursor-grab" 
        {...listeners} 
      >
        {task.title}
      </h3>
      {task.description && (
        <p className="text-sm text-gray-600 mb-2">{task.description}</p>
      )}
      <div className="flex flex-wrap gap-x-3 text-xs text-gray-500">
        {task.dueDate && (
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {task.dueDate}
          </span>
        )}
        {task.assignedTo && (
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {task.assignedTo}
          </span>
        )}
      </div>

      {/* Silme Butonu */}
      <button
        onClick={handleDeleteClick}
        className="absolute top-2 right-2 p-1 bg-red-100 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        title="Görevi Sil"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default TaskCard;

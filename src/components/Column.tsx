// src/components/Column.tsx
import React from 'react';
import TaskCard from './TaskCard';
import type { Column as ColumnType, Task } from '../types';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void; 
}

const Column: React.FC<ColumnProps> = ({ column, tasks, onEditTask, onDeleteTask }) => {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
    },
  });

  return (
    <div
      ref={setNodeRef}
      className="bg-gray-50 p-4 rounded-lg shadow-md w-80 flex-shrink-0"
    >
      <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2 border-gray-200">
        {column.title}
      </h2>
      <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[50px]">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task.id)} 
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

export default Column;

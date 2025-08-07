// src/components/Board.tsx
import React from 'react';
import Column from './Column';
import type { Board as BoardType, Task } from '../types';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';

interface BoardProps {
  board: BoardType;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void; 
}

const Board: React.FC<BoardProps> = ({ board, onEditTask, onDeleteTask }) => {
  return (
    <SortableContext items={board.columnIds} strategy={horizontalListSortingStrategy}>
      <div className="flex space-x-6 overflow-x-auto p-4">
        {board.columnIds.map((columnId) => {
          const column = board.columns[columnId];
          const tasks = column.taskIds.map((taskId) => board.tasks[taskId]);

          return (
            <Column
              key={column.id}
              column={column}
              tasks={tasks}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask} 
            />
          );
        })}
      </div>
    </SortableContext>
  );
};

export default Board;

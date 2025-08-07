// src/types/index.ts
export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  assignedTo?: string;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

export interface Board {
  id: string;
  title: string;
  columnIds: string[];
  columns: { [key: string]: Column };
  tasks: { [key: string]: Task };
}

export interface AppData {
  boards: { [key: string]: Board };
  activeBoardId: string | null;
}

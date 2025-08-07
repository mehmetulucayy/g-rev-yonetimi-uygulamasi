// src/store/taskStore.ts
import { create } from 'zustand';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  dueDate?: string;
  assignedTo?: string;
}

interface TaskState {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTaskStatus: (id: string, newStatus: Task['status']) => void;
  updateTask: (updatedTask: Task) => void;
  deleteTask: (id: string) => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [
    { id: '1', title: 'Proje Planı Hazırla', description: 'Gereksinimleri ve zaman çizelgesini belirle.', status: 'todo', dueDate: '2025-08-01', assignedTo: 'Mehmet' },
    { id: '2', title: 'React Bileşenleri Oluştur', description: 'Ana UI bileşenlerini kodla.', status: 'todo', assignedTo: 'Ayşe' },
    { id: '3', title: 'API Entegrasyonu Yap', description: 'Backend ile veri alışverişini sağla.', status: 'in-progress', dueDate: '2025-08-15', assignedTo: 'Mehmet' },
    { id: '4', title: 'Dokümantasyonu Güncelle', description: 'Kullanım kılavuzunu ve teknik dokümanı hazırla.', status: 'done' },
    { id: '5', title: 'Testleri Yaz', description: 'Uygulama için birim ve entegrasyon testleri.', status: 'done', assignedTo: 'Mehmet' },
  ],
  addTask: (newTaskData) => set((state) => ({
    tasks: [...state.tasks, { ...newTaskData, id: String(state.tasks.length + 1) }] // Basit ID ataması
  })),
  updateTaskStatus: (id, newStatus) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      ),
    })),
  updateTask: (updatedTask) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      ),
    })),
  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    })),
}));
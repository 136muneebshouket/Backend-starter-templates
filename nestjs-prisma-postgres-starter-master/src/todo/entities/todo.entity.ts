import { TodoPriority } from '../dto/create-todo.dto';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TodoPriority;
  createdAt: Date;
}

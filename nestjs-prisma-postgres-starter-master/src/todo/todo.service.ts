import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { CreateTodoDto, TodoPriority } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodoService {
  // Static in-memory data store
  private todos: Todo[] = [
    {
      id: '1',
      title: 'Learn NestJS Microservices',
      description: 'Understand TCP transport layer',
      completed: false,
      priority: TodoPriority.HIGH,
      createdAt: new Date('2026-04-10'),
    },
    {
      id: '2',
      title: 'Build Todo API',
      description: 'Create CRUD with static data',
      completed: true,
      priority: TodoPriority.MEDIUM,
      createdAt: new Date('2026-04-12'),
    },
    {
      id: '3',
      title: 'Write tests',
      description: undefined,
      completed: false,
      priority: TodoPriority.LOW,
      createdAt: new Date('2026-04-14'),
    },
  ];

  private nextId = 4;

  create(dto: CreateTodoDto): Todo {
       const todo: Todo = {
      id: String(this.nextId++),
      title: dto.title,
      description: dto.description || undefined,
      completed: false,
      priority: dto.priority || TodoPriority.MEDIUM,
      createdAt: new Date(),
    };
    // throw new Error('Simulated error in create method'); // Simulate an error to test exception handling
    this.todos.push(todo);
    return todo
  }

  findAll(): Todo[] {
    return this.todos;
  }

  findOne(id: string): Todo {
    const todo = this.todos.find((t) => t.id === id);
    if (!todo) {
      // RpcException propagates properly over TCP to the HTTP gateway
      throw new RpcException({ statusCode: 404, message: `Todo #${id} not found` });
    }
    return todo;
  }

  update(dto: UpdateTodoDto): Todo {
    const index = this.todos.findIndex((t) => t.id === dto.id);
    if (index === -1) {
      throw new RpcException({ statusCode: 404, message: `Todo #${dto.id} not found` });
    }
    const existing = this.todos[index];
    this.todos[index] = {
      ...existing,
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.completed !== undefined && { completed: dto.completed }),
      ...(dto.priority !== undefined && { priority: dto.priority }),
    };
    return this.todos[index];
  }

  remove(id: string): { deleted: boolean; id: string } {
    const index = this.todos.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new RpcException({ statusCode: 404, message: `Todo #${id} not found` });
    }
    this.todos.splice(index, 1);
    return { deleted: true, id };
  }
}

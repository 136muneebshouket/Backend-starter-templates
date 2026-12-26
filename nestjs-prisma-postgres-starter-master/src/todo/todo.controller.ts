import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TodoService } from './todo.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Controller()
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @MessagePattern({ cmd: 'create_todo' })
  create(@Payload() createTodoDto: CreateTodoDto) {
    return this.todoService.create(createTodoDto);
  }

  @MessagePattern({ cmd: 'find_all_todos' })
  findAll() {
    return this.todoService.findAll();
  }

  @MessagePattern({ cmd: 'find_one_todo' })
  findOne(@Payload() data: { id: string }) {
    return this.todoService.findOne(data.id);
  }

  @MessagePattern({ cmd: 'update_todo' })
  update(@Payload() updateTodoDto: UpdateTodoDto) {
    return this.todoService.update(updateTodoDto);
  }

  @MessagePattern({ cmd: 'remove_todo' })
  remove(@Payload() data: { id: string }) {
    return this.todoService.remove(data.id);
  }
}

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Inject,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
// import { SkipThrottle } from '@nestjs/throttler';
import { AppService } from './app.service';
import { AuthGuard } from './common/guards/auth.guard';
import { CreateTodoDto } from './todo/dto/create-todo.dto';
import { UpdateTodoDto } from './todo/dto/update-todo.dto';
import { firstValueFrom } from 'rxjs';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Inject('TODO_SERVICE') private readonly todoClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: 'Health check endpoint' })
  // @SkipThrottle()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // ──── Todo Microservice Gateway Endpoints ────

  // PUBLIC: no auth needed — test basic microservice communication
  // @SkipThrottle()
  @Get('todos')
  @ApiOperation({ summary: '[Public] Get all todos from microservice' })
  async getAllTodos() {
    return firstValueFrom(
      this.todoClient.send({ cmd: 'find_all_todos' }, {}),
    );
  }

  // PUBLIC: test error propagation from microservice
  // @SkipThrottle()
  @Get('todos/:id')
  @ApiOperation({ summary: '[Public] Get a single todo — test error if not found' })
  async getOneTodo(@Param('id') id: string) {
    return firstValueFrom(
      this.todoClient.send({ cmd: 'find_one_todo' }, { id }),
    );
  }

  // PROTECTED: requires auth token — test AuthGuard with microservice
  @UseGuards(AuthGuard)
  @Post('todos')
  @ApiOperation({ summary: '[Protected] Create a todo — requires auth token' })
  async createTodo(@Body() dto: CreateTodoDto) {
    return firstValueFrom(
      this.todoClient.send({ cmd: 'create_todo' }, dto),
    );
  }

  // PROTECTED: requires auth token
  @UseGuards(AuthGuard)
  @Patch('todos/:id')
  @ApiOperation({ summary: '[Protected] Update a todo — requires auth token' })
  async updateTodo(@Param('id') id: string, @Body() dto: Partial<CreateTodoDto>) {
    return firstValueFrom(
      this.todoClient.send({ cmd: 'update_todo' }, { ...dto, id }),
    );
  }

  // PROTECTED: requires auth token
  @UseGuards(AuthGuard)
  @Delete('todos/:id')
  @ApiOperation({ summary: '[Protected] Delete a todo — requires auth token' })
  async deleteTodo(@Param('id') id: string) {
    return firstValueFrom(
      this.todoClient.send({ cmd: 'remove_todo' }, { id }),
    );
  }
}

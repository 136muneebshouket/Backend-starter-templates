import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { TodoModule } from './todo.module';
import { TodoServiceExceptionFilter } from './filters/todo-exception.filter';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TodoModule,
    {
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: 5001,
      },
    },
  );

    app.useGlobalFilters(new TodoServiceExceptionFilter());

  await app.listen();
  console.log('Todo Microservice is listening on TCP port 5001');
}
bootstrap();

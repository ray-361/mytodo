import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';

class ParseTaskDto {
  input: string;
}

class ChatDto {
  message: string;
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-task')
  parseTask(@Body() dto: ParseTaskDto) {
    return this.aiService.parseTask(dto.input);
  }

  @Post('chat')
  chat(@Body() dto: ChatDto) {
    return this.aiService.chat(dto.message);
  }
}

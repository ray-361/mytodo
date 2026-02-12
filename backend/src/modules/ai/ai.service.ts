import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface TaskParseResult {
  title: string;
  description?: string;
  category?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  estimatedDuration?: number;
  tags?: string[];
}

@Injectable()
export class AiService {
  private ollamaBaseUrl: string;
  private ollamaModel: string;

  constructor(private configService: ConfigService) {
    this.ollamaBaseUrl = this.configService.get('OLLAMA_BASE_URL', 'http://localhost:11434');
    this.ollamaModel = this.configService.get('OLLAMA_MODEL', 'gemma3:4b');
  }

  /**
   * 解析自然语言任务描述
   */
  async parseTask(input: string): Promise<TaskParseResult> {
    // TODO: 实现与Ollama的集成
    // 暂时返回简单的解析结果
    return {
      title: input,
      description: input,
    };
  }

  /**
   * 获取AI建议
   */
  async getSuggestions(context: string): Promise<string[]> {
    // TODO: 实现AI建议功能
    return ['建议1', '建议2', '建议3'];
  }

  /**
   * 自然语言对话
   */
  async chat(message: string): Promise<string> {
    // TODO: 实现对话功能
    return `收到消息: ${message}`;
  }

  /**
   * 生成任务总结
   */
  async generateSummary(tasks: any[]): Promise<string> {
    // TODO: 实现任务总结生成
    return `您有 ${tasks.length} 个任务`;
  }
}

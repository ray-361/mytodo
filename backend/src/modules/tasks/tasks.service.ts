import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../../entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

interface FindAllOptions {
  status?: string;
  categoryId?: string;
  priority?: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : null,
      reminderTime: createTaskDto.reminderTime ? new Date(createTaskDto.reminderTime) : null,
    });
    return this.taskRepository.save(task);
  }

  async findAll(options: FindAllOptions = {}): Promise<{ data: Task[]; total: number }> {
    const { status, categoryId, priority, limit = 20, offset = 0 } = options;
    
    const queryBuilder = this.taskRepository.createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.tags', 'tags')
      .orderBy('task.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    if (status) {
      queryBuilder.andWhere('task.status = :status', { status });
    }

    if (categoryId) {
      queryBuilder.andWhere('task.categoryId = :categoryId', { categoryId });
    }

    if (priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority });
    }

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['category', 'tags'],
    });

    if (!task) {
      throw new NotFoundException(`任务 ${id} 不存在`);
    }

    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);
    
    // 构建更新数据
    const updateData: Partial<Task> = {};
    
    // 复制基本字段
    if (updateTaskDto.title !== undefined) updateData.title = updateTaskDto.title;
    if (updateTaskDto.description !== undefined) updateData.description = updateTaskDto.description;
    if (updateTaskDto.status !== undefined) updateData.status = updateTaskDto.status;
    if (updateTaskDto.priority !== undefined) updateData.priority = updateTaskDto.priority;
    if (updateTaskDto.categoryId !== undefined) updateData.categoryId = updateTaskDto.categoryId;
    if (updateTaskDto.estimatedDuration !== undefined) updateData.estimatedDuration = updateTaskDto.estimatedDuration;
    if (updateTaskDto.rawInput !== undefined) updateData.rawInput = updateTaskDto.rawInput;
    if (updateTaskDto.source !== undefined) updateData.source = updateTaskDto.source;
    if (updateTaskDto.reminderEnabled !== undefined) updateData.reminderEnabled = updateTaskDto.reminderEnabled;
    
    // 处理日期字段
    if (updateTaskDto.dueDate !== undefined) {
      updateData.dueDate = updateTaskDto.dueDate ? new Date(updateTaskDto.dueDate) : null;
    }
    if (updateTaskDto.reminderTime !== undefined) {
      updateData.reminderTime = updateTaskDto.reminderTime ? new Date(updateTaskDto.reminderTime) : null;
    }

    Object.assign(task, updateData);
    return this.taskRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    const result = await this.taskRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`任务 ${id} 不存在`);
    }
  }

  async complete(id: string): Promise<Task> {
    const task = await this.findOne(id);
    task.status = 'completed';
    task.completedAt = new Date();
    return this.taskRepository.save(task);
  }

  async getStatistics(): Promise<any> {
    const total = await this.taskRepository.count();
    const pending = await this.taskRepository.count({ where: { status: 'pending' } });
    const inProgress = await this.taskRepository.count({ where: { status: 'in_progress' } });
    const completed = await this.taskRepository.count({ where: { status: 'completed' } });
    const cancelled = await this.taskRepository.count({ where: { status: 'cancelled' } });

    return {
      total,
      pending,
      inProgress,
      completed,
      cancelled,
    };
  }
}

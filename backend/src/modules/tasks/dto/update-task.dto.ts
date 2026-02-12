import { IsString, IsOptional, IsUUID, IsEnum, IsDateString, IsInt, IsBoolean } from 'class-validator';
import { TaskStatusValues, TaskPriorityValues, TaskSourceValues } from '../../../entities/task.entity';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatusValues)
  status?: typeof TaskStatusValues[number];

  @IsOptional()
  @IsEnum(TaskPriorityValues)
  priority?: typeof TaskPriorityValues[number];

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsInt()
  estimatedDuration?: number;

  @IsOptional()
  @IsString()
  rawInput?: string;

  @IsOptional()
  @IsEnum(TaskSourceValues)
  source?: typeof TaskSourceValues[number];

  @IsOptional()
  @IsBoolean()
  reminderEnabled?: boolean;

  @IsOptional()
  @IsDateString()
  reminderTime?: string;
}

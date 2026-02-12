import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Category } from './category.entity';
import { Tag } from './tag.entity';
import { User } from './user.entity';

export const TaskStatusValues = ['pending', 'in_progress', 'completed', 'cancelled'] as const;
export type TaskStatus = typeof TaskStatusValues[number];

export const TaskPriorityValues = ['low', 'medium', 'high', 'urgent'] as const;
export type TaskPriority = typeof TaskPriorityValues[number];

export const TaskSourceValues = ['manual', 'voice', 'wechat', 'ai'] as const;
export type TaskSource = typeof TaskSourceValues[number];

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'pending',
  })
  status: TaskStatus;

  @Column({
    type: 'varchar',
    length: 10,
    default: 'medium',
  })
  priority: TaskPriority;

  @Column({ type: 'uuid', name: 'category_id', nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, (category) => category.tasks, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;

  @Column({ type: 'uuid', name: 'user_id', nullable: true })
  userId: string | null;

  @ManyToOne(() => User, (user) => user.tasks, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ type: 'timestamptz', name: 'due_date', nullable: true })
  dueDate: Date | null;

  @Column({ type: 'timestamptz', name: 'completed_at', nullable: true })
  completedAt: Date | null;

  @Column({ type: 'int', name: 'estimated_duration', nullable: true })
  estimatedDuration: number | null;

  @Column({ type: 'int', name: 'actual_duration', nullable: true })
  actualDuration: number | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'manual',
  })
  source: TaskSource;

  @Column({ type: 'text', name: 'raw_input', nullable: true })
  rawInput: string | null;

  @Column({ type: 'boolean', name: 'ai_processed', default: false })
  aiProcessed: boolean;

  @Column({ type: 'boolean', name: 'reminder_enabled', default: false })
  reminderEnabled: boolean;

  @Column({ type: 'timestamptz', name: 'reminder_time', nullable: true })
  reminderTime: Date | null;

  @ManyToMany(() => Tag, (tag) => tag.tasks)
  @JoinTable({
    name: 'task_tags',
    joinColumn: { name: 'task_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

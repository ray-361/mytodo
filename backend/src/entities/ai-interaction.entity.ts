import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('ai_interactions')
export class AiInteraction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, name: 'interaction_type' })
  interactionType: string;

  @Column({ type: 'text', name: 'input_text' })
  inputText: string;

  @Column({ type: 'text', name: 'output_text', nullable: true })
  outputText: string | null;

  @Column({ type: 'jsonb', nullable: true })
  context: Record<string, any> | null;

  @Column({ type: 'varchar', length: 50, name: 'model_used', nullable: true })
  modelUsed: string | null;

  @Column({ type: 'int', name: 'processing_time_ms', nullable: true })
  processingTimeMs: number | null;

  @Column({ type: 'boolean', default: true })
  success: boolean;

  @Column({ type: 'text', name: 'error_message', nullable: true })
  errorMessage: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

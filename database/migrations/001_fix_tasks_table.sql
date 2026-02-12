-- 修复：添加 user_id 列到 tasks 表

-- 先检查列是否存在，如果不存在则添加
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'tasks' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE tasks ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE SET NULL;
        CREATE INDEX idx_tasks_user_id ON tasks(user_id);
        RAISE NOTICE 'Added user_id column to tasks table';
    ELSE
        RAISE NOTICE 'user_id column already exists';
    END IF;
END $$;

-- 检查其他可能缺失的列
DO $$
BEGIN
    -- 检查 completed_at 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'completed_at'
    ) THEN
        ALTER TABLE tasks ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;
    END IF;
    
    -- 检查 estimated_duration 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'estimated_duration'
    ) THEN
        ALTER TABLE tasks ADD COLUMN estimated_duration INTEGER;
    END IF;
    
    -- 检查 actual_duration 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'actual_duration'
    ) THEN
        ALTER TABLE tasks ADD COLUMN actual_duration INTEGER;
    END IF;
    
    -- 检查 raw_input 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'raw_input'
    ) THEN
        ALTER TABLE tasks ADD COLUMN raw_input TEXT;
    END IF;
    
    -- 检查 ai_processed 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'ai_processed'
    ) THEN
        ALTER TABLE tasks ADD COLUMN ai_processed BOOLEAN DEFAULT false;
    END IF;
    
    -- 检查 reminder_enabled 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'reminder_enabled'
    ) THEN
        ALTER TABLE tasks ADD COLUMN reminder_enabled BOOLEAN DEFAULT false;
    END IF;
    
    -- 检查 reminder_time 列
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tasks' AND column_name = 'reminder_time'
    ) THEN
        ALTER TABLE tasks ADD COLUMN reminder_time TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

-- 查看tasks表的最终结构
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'tasks' 
ORDER BY ordinal_position;

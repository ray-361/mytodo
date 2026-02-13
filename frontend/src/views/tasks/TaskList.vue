<template>
  <div class="layout">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="logo">
        <h1>久记</h1>
      </div>
      <nav class="nav-menu">
        <router-link to="/tasks" class="nav-item active">
          <el-icon><List /></el-icon>
          <span>任务列表</span>
        </router-link>
      </nav>
      <div class="user-info">
        <el-dropdown>
          <span class="user-name">
            {{ authStore.username }}
            <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content">
      <header class="header">
        <h2>任务管理</h2>
        <el-button type="primary" :icon="Plus" @click="showAddDialog = true">
          新建任务
        </el-button>
      </header>

      <div class="content">
        <el-card class="task-card" v-loading="taskStore.loading">
          <template #header>
            <div class="card-header">
              <span>我的任务</span>
              <el-radio-group v-model="filterStatus" size="small">
                <el-radio-button label="">全部</el-radio-button>
                <el-radio-button label="pending">待办</el-radio-button>
                <el-radio-button label="completed">已完成</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <el-empty v-if="!taskStore.loading && taskStore.tasks.length === 0" description="暂无任务" />
          
          <div v-else class="task-list">
            <div
              v-for="task in taskStore.tasks"
              :key="task.id"
              class="task-item"
              :class="{ completed: task.status === 'completed' }"
            >
              <el-checkbox
                :model-value="task.status === 'completed'"
                @change="() => toggleTask(task)"
              />
              <div class="task-content">
                <span class="task-title">{{ task.title }}</span>
                <span class="task-desc">{{ task.description }}</span>
              </div>
              <div class="task-actions">
                <el-tag :type="getPriorityType(task.priority)" size="small">
                  {{ getPriorityLabel(task.priority) }}
                </el-tag>
                <el-button 
                  type="danger" 
                  icon="Delete" 
                  size="small" 
                  @click="deleteTask(task.id)"
                  circle
                />
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </main>

    <!-- 添加任务对话框 -->
    <el-dialog v-model="showAddDialog" title="新建任务" width="500px">
      <el-form :model="newTask" label-width="80px">
        <el-form-item label="标题">
          <el-input v-model="newTask.title" placeholder="请输入任务标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="newTask.description"
            type="textarea"
            rows="3"
            placeholder="请输入任务描述（可选）"
          />
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="newTask.priority" placeholder="选择优先级">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false" :disabled="submitting">取消</el-button>
        <el-button type="primary" @click="addTask" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, List, ArrowDown } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { useTaskStore } from '../../stores/task'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()
const taskStore = useTaskStore()

const submitting = ref(false)
const filterStatus = ref('')
const showAddDialog = ref(false)
const newTask = reactive({
  title: '',
  description: '',
  priority: 'medium'
})

const getPriorityType = (priority: string) => {
  const map: Record<string, string> = {
    low: 'info',
    medium: 'success',
    high: 'warning',
    urgent: 'danger'
  }
  return map[priority] || 'info'
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || '中'
}

const loadTasks = async () => {
  await taskStore.loadTasks(
    filterStatus.value ? { status: filterStatus.value } : undefined
  )
}

const toggleTask = async (task: any) => {
  await taskStore.toggleTaskStatus(task)
}

const addTask = async () => {
  if (!newTask.title.trim()) {
    ElMessage.warning('请输入任务标题')
    return
  }
  
  submitting.value = true
  const taskData = {
    title: newTask.title,
    description: newTask.description,
    priority: newTask.priority
  }
  
  const success = await taskStore.createTask(taskData)
  if (success) {
    showAddDialog.value = false
    // 重置表单
    newTask.title = ''
    newTask.description = ''
    newTask.priority = 'medium'
  }
  submitting.value = false
}

const deleteTask = async (taskId: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个任务吗？此操作不可恢复。',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await taskStore.deleteTask(taskId)
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete task error:', error)
    }
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
  ElMessage.success('已退出登录')
}

onMounted(() => {
  loadTasks()
})

// 监听过滤状态变化
watch(filterStatus, () => {
  loadTasks()
})
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 200px;
  background: #fff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.logo h1 {
  margin: 0;
  font-size: 24px;
  color: #409eff;
  text-align: center;
}

.nav-menu {
  flex: 1;
  padding: 20px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #606266;
  text-decoration: none;
  transition: all 0.3s;
}

.nav-item:hover,
.nav-item.active {
  background: #ecf5ff;
  color: #409eff;
}

.nav-item .el-icon {
  margin-right: 8px;
}

.user-info {
  padding: 16px 20px;
  border-top: 1px solid #e4e7ed;
}

.user-name {
  cursor: pointer;
  color: #606266;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.task-card {
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  transition: all 0.3s;
}

.task-item:hover {
  background: #ecf5ff;
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #909399;
}

.task-content {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.task-desc {
  font-size: 14px;
  color: #909399;
}

.task-actions {
  display: flex;
  gap: 8px;
}
</style>

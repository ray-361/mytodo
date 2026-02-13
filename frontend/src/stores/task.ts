import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { taskApi } from '../api/task'
import { ElMessage } from 'element-plus'

export interface Task {
  id: string
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  categoryId: string | null
  dueDate: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export const useTaskStore = defineStore('task', () => {
  // State
  const tasks = ref<Task[]>([])
  const loading = ref(false)
  const statistics = ref({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0
  })

  // Getters
  const pendingTasks = computed(() => tasks.value.filter(t => t.status === 'pending'))
  const completedTasks = computed(() => tasks.value.filter(t => t.status === 'completed'))

  // Actions
  const loadTasks = async (filters?: { status?: string; categoryId?: string }) => {
    try {
      loading.value = true
      const response: any = await taskApi.getTasks(filters)
      tasks.value = response.data || []
      return true
    } catch (error) {
      ElMessage.error('加载任务失败')
      console.error('Load tasks error:', error)
      return false
    } finally {
      loading.value = false
    }
  }

  const createTask = async (taskData: any) => {
    try {
      await taskApi.createTask(taskData)
      ElMessage.success('任务创建成功')
      await loadTasks()
      return true
    } catch (error) {
      ElMessage.error('创建任务失败')
      console.error('Create task error:', error)
      return false
    }
  }

  const updateTask = async (taskId: string, taskData: any) => {
    try {
      await taskApi.updateTask(taskId, taskData)
      ElMessage.success('任务更新成功')
      await loadTasks()
      return true
    } catch (error) {
      ElMessage.error('更新任务失败')
      console.error('Update task error:', error)
      return false
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      await taskApi.deleteTask(taskId)
      ElMessage.success('任务删除成功')
      await loadTasks()
      return true
    } catch (error) {
      ElMessage.error('删除任务失败')
      console.error('Delete task error:', error)
      return false
    }
  }

  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    try {
      await taskApi.updateTask(task.id, { status: newStatus })
      task.status = newStatus
      ElMessage.success(newStatus === 'completed' ? '任务已完成' : '任务已恢复')
      return true
    } catch (error) {
      ElMessage.error('更新任务状态失败')
      console.error('Toggle task error:', error)
      return false
    }
  }

  const loadStatistics = async () => {
    try {
      const response: any = await taskApi.getStatistics()
      statistics.value = response
      return true
    } catch (error) {
      console.error('Load statistics error:', error)
      return false
    }
  }

  return {
    tasks,
    loading,
    statistics,
    pendingTasks,
    completedTasks,
    loadTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    loadStatistics
  }
})

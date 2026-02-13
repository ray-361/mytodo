import request from '../utils/request'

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

export interface CreateTaskData {
  title: string
  description?: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  categoryId?: string
  dueDate?: string
}

export const taskApi = {
  // 获取任务列表
  getTasks(params?: { status?: string; categoryId?: string }) {
    return request.get('/tasks', { params })
  },

  // 获取任务统计
  getStatistics() {
    return request.get('/tasks/statistics')
  },

  // 创建任务
  createTask(data: CreateTaskData) {
    return request.post('/tasks', data)
  },

  // 更新任务
  updateTask(id: string, data: Partial<CreateTaskData>) {
    return request.patch(`/tasks/${id}`, data)
  },

  // 删除任务
  deleteTask(id: string) {
    return request.delete(`/tasks/${id}`)
  },

  // 完成任务
  completeTask(id: string) {
    return request.patch(`/tasks/${id}/complete`)
  }
}

export default taskApi

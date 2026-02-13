import { vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// 设置全局的 Pinia 实例
setActivePinia(createPinia())

// Mock Element Plus 的 ElMessage
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn()
    }
  }
})
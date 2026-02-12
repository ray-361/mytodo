# 久记 - 架构调整方案

> **调整日期**：2026年2月12日  
> **调整内容**：Ollama部署位置变更（虚拟机 → macOS宿主机）  
> **原因**：qwen3 4B模型对虚拟机硬件要求较高  

---

## 🎯 架构调整说明

### 原方案（已调整）

```
macOS宿主机（开发）
    ↓ 连接
CentOS虚拟机（服务）
├── PostgreSQL
├── Redis
└── Ollama ❌（硬件要求高，移除）
```

### 新方案（推荐）

```
macOS宿主机（开发 + AI服务）
├── 后端代码（Node.js）
├── 前端代码（Vue3）
└── Ollama ✅（本地部署，利用Mac性能）
    ↓ 连接
CentOS虚拟机（数据服务）
├── PostgreSQL
└── Redis
```

**或者更简单的方案**（所有服务都在macOS）：

```
macOS宿主机（完整开发环境）
├── 后端代码（Node.js）
├── 前端代码（Vue3）
├── Ollama（AI服务）
├── PostgreSQL（通过Docker/Podman）
└── Redis（通过Docker/Podman）
```

---

## ✅ macOS部署Ollama的可行性

### 完全可行！

**Ollama官方支持**：
- ✅ 原生支持macOS（Apple Silicon M1/M2/M3）
- ✅ 支持macOS（Intel）
- ✅ 可以利用Apple Silicon的Neural Engine加速
- ✅ 安装简单（下载App或Homebrew）

**性能优势**：
- 🚀 **GPU加速**：Apple Silicon可以利用Metal/GPU
- 🚀 **内存效率**：macOS内存管理优于Linux虚拟机
- 🚀 **响应速度**：本地访问，无网络延迟

**安装方式**：

**方式1：Homebrew（推荐）**
```bash
brew install ollama
```

**方式2：官方App**
- 下载Ollama.app拖到Applications
- 双击运行，自动在后台启动服务

**模型下载**：
```bash
# 在macOS终端执行
ollama pull qwen3:4b  # 或选择其他合适大小的模型
ollama pull nomic-embed-text
```

---

## 📊 模型选择建议

### 根据你的Mac配置选择

| Mac配置 | 推荐模型 | 内存占用 | 性能 |
|---------|---------|---------|------|
| M1/M2 8GB | qwen3:4b | ~6GB | 良好 |
| M1/M2 16GB | qwen3:7b | ~10GB | 优秀 |
| M1/M2 32GB+ | qwen3:14b | ~18GB | 极致 |
| Intel 16GB | qwen3:4b | ~6GB | 良好 |

**建议**：
- 如果Mac是M系列8GB内存 → 使用 `qwen3:4b`
- 如果Mac是M系列16GB内存 → 使用 `qwen3:7b`
- 如果担心性能 → 先用4B版本，后续升级

---

## 🔄 迁移到云端/旧笔记本的难点分析

### 难点评估

| 迁移项目 | 难度 | 说明 | 解决方案 |
|---------|------|------|---------|
| **Ollama迁移** | ⭐ 低 | 只需在新环境重新下载模型 | 重新pull模型即可 |
| **PostgreSQL迁移** | ⭐⭐ 中 | 需要导出导入数据 | pg_dump/pg_restore |
| **Redis迁移** | ⭐ 低 | 主要是缓存，可重建 | 无需特别迁移 |
| **代码迁移** | ⭐ 低 | 直接复制代码 | Git克隆或复制 |
| **配置迁移** | ⭐⭐ 中 | IP地址需要更新 | 环境变量配置 |
| **网络配置** | ⭐⭐⭐ 高 | 从本地网络变为远程网络 | 需要SSL/域名 |

### 详细迁移方案

#### 场景1：迁移到云端服务器

**步骤**：
1. **准备云服务器**（推荐2核4G起步）
2. **部署PostgreSQL**（云数据库或自建）
3. **部署Redis**（自建）
4. **部署Ollama**：
   ```bash
   # 云服务器需要GPU或选择CPU版本
   # 如果云服务器无GPU，使用CPU版本
   ollama pull qwen3:4b  # 4B版本对服务器要求低
   ```
5. **代码部署**：
   ```bash
   git clone https://github.com/你的账号/mytodo.git
   cd mytodo/backend
   npm install
   npm run build
   npm run start:prod
   ```
6. **更新配置**：
   ```env
   # 从本地配置改为云端配置
   DB_HOST=云端数据库IP
   REDIS_HOST=云端RedisIP
   OLLAMA_HOST=localhost  # 如果Ollama在同一台服务器
   ```

**主要难点**：
- ⚠️ **Ollama在云端**：如果云服务器无GPU，Ollama运行会很慢
- ⚠️ **解决方案**：使用API服务（DeepSeek/OpenAI）替代本地Ollama
- ⚠️ **成本**：云服务器+GPU成本较高

#### 场景2：迁移到旧笔记本

**步骤**：
1. **准备旧笔记本**（安装Ubuntu或继续使用CentOS）
2. **安装Docker/Podman**
3. **部署所有服务**（与虚拟机相同）
4. **数据迁移**：
   ```bash
   # 从虚拟机导出数据
   pg_dump -h 虚拟机IP -U mytodo mytodo > backup.sql
   
   # 导入到旧笔记本
   psql -h 旧笔记本IP -U mytodo mytodo < backup.sql
   ```

**主要难点**：
- ⚠️ **旧笔记本性能**：可能比虚拟机还差
- ⚠️ **Ollama运行**：旧笔记本可能无法流畅运行qwen3
- ⚠️ **解决方案**：旧笔记本只跑数据库，Ollama用API替代

---

## 💡 推荐方案

### 开发阶段（现在 - Week 14）

**方案：macOS完整开发环境**

```
macOS宿主机
├── 后端服务（Node.js）- 本地运行
├── 前端服务（Vue3）- 本地运行
├── Ollama（AI服务）- 本地运行
├── PostgreSQL（Docker）- 本地运行
└── Redis（Docker）- 本地运行
```

**优点**：
- ✅ 性能最好（利用Mac硬件）
- ✅ 开发体验最佳
- ✅ 无需维护虚拟机
- ✅ 响应速度最快

**在macOS上部署PostgreSQL和Redis**：
```bash
# 使用Docker Desktop for Mac
# 或 Podman for Mac
brew install podman

# 启动PostgreSQL
podman run -d --name postgres -p 5432:5432 -e POSTGRES_PASSWORD=xxx postgres:15

# 启动Redis
podman run -d --name redis -p 6379:6379 redis:7

# 启动Ollama（本地安装）
brew install ollama
ollama serve  # 后台运行
ollama pull qwen3:4b
```

### 生产部署阶段（Week 14+）

**推荐方案：云端 + API**

```
云端服务器
├── 后端服务（Node.js）
├── PostgreSQL（云数据库）
├── Redis（自建）
└── 不使用Ollama ❌
    ↓ 替代
DeepSeek API（或其他大模型API）✅
```

**为什么不建议在云端部署Ollama**：
- ❌ GPU成本高（需要带GPU的云服务器）
- ❌ 维护复杂
- ❌ 模型文件大（传输慢）
- ✅ API更便宜（月度成本¥0-5）
- ✅ 无需维护
- ✅ 性能稳定

**例外情况**：
- 如果你有闲置的高性能服务器（带GPU）
- 或者使用私有化部署（公司内部）
- 可以考虑云端部署Ollama

---

## 📝 需要更新的文档

### 1. 开发环境架构方案.md
需要更新为macOS完整开发环境方案

### 2. 数据库架构方案-v2.md
更新为macOS本地部署PostgreSQL/Redis

### 3. Week 1 任务清单
更新为macOS部署流程

### 4. 生产部署方案
更新为云端+API方案

---

## ✅ 总结

### 你的问题回答

**Q1：macOS部署Ollama是否可行？**
- ✅ **完全可行**，甚至比虚拟机更好
- ✅ 性能更优（可利用GPU加速）
- ✅ 安装更简单

**Q2：迁移到云端/旧笔记本是否有难点？**
- **迁移Ollama**：简单（重新下载模型）
- **迁移数据库**：中等（需要导出导入）
- **真正难点**：云端运行Ollama成本高、性能差
- **解决方案**：生产环境用API替代本地Ollama

### 建议的最终架构

**开发阶段**（现在）：
- 全部在macOS运行（后端+前端+Ollama+数据库）
- 性能最好，开发体验最佳

**生产阶段**（Week 14+）：
- 云端运行：后端 + PostgreSQL + Redis
- 使用API：DeepSeek/OpenAI（替代Ollama）
- 成本低，维护简单，性能稳定

**是否需要我更新所有相关文档？** 🚀

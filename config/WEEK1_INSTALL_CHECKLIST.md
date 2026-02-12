# Week 1 安装清单 - 等待用户确认

> **创建日期**：2026年2月12日  
> **目标**：搭建完整开发环境  
> **方案**：方案A（虚拟机数据库 + macOS开发）  

---

## ⚠️ 重要说明

**本清单中的所有安装操作都需要用户确认后才能执行**

**确认方式**：
- 每项安装前我会明确告知
- 等待用户回复"确认安装"后执行
- 所有删除操作只移动到回收站

---

## 📋 Week 1 Day 1 (预计4-6小时)

### 阶段1：macOS环境检查 (30分钟)

**待确认操作**：检查现有环境
```bash
# 检查1：Node.js
node --version

# 检查2：Git
git --version

# 检查3：Ollama
ollama --version
ollama list

# 检查4：Podman
podman --version
```

**用户确认**：
- [ ] "请检查我macOS上的Node.js/Git/Ollama/Podman状态"

---

### 阶段2：虚拟机服务部署 (2-3小时)

**待确认操作1**：检查虚拟机状态
```bash
# SSH连接到虚拟机（需要用户提供连接方式）
# 检查：CentOS版本、Podman是否已安装
```

**用户确认**：
- [ ] "我需要连接到虚拟机检查环境，请提供SSH信息或确认如何连接"

**待确认操作2**：部署PostgreSQL 15
```bash
# 在虚拟机CentOS中执行
podman run -d --name mytodo-postgres \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=mytodo \
  -e POSTGRES_USER=mytodo \
  -v mytodo_postgres_data:/var/lib/postgresql/data \
  docker.io/postgres:15-alpine
```

**用户确认**：
- [ ] "确认在虚拟机部署PostgreSQL 15容器"

**待确认操作3**：部署Redis 7
```bash
# 在虚拟机CentOS中执行
podman run -d --name mytodo-redis \
  -p 6379:6379 \
  -v mytodo_redis_data:/data \
  docker.io/redis:7-alpine \
  redis-server --appendonly yes
```

**用户确认**：
- [ ] "确认在虚拟机部署Redis 7容器"

**待确认操作4**：初始化数据库
```bash
# 创建数据库扩展
podman exec -it mytodo-postgres psql -U mytodo -d mytodo -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
podman exec -it mytodo-postgres psql -U mytodo -d mytodo -c "CREATE EXTENSION IF NOT EXISTS \"pg_trgm\";"
podman exec -it mytodo-postgres psql -U mytodo -d mytodo -c "CREATE EXTENSION IF NOT EXISTS \"ltree\";"
```

**用户确认**：
- [ ] "确认初始化PostgreSQL数据库（创建扩展）"

---

### 阶段3：macOS开发工具安装 (1-2小时)

**待确认操作1**：安装Node.js 18+
```bash
# 如果未安装
brew install node@18
```

**用户确认**：
- [ ] "确认在macOS安装Node.js 18（如果尚未安装）"

**待确认操作2**：安装Git并配置
```bash
# 配置Git（需要用户提供GitHub用户名和邮箱）
git config --global user.name "YOUR_GITHUB_USERNAME"
git config --global user.email "YOUR_GITHUB_EMAIL"
git config --global init.defaultBranch main
```

**用户确认**：
- [ ] "请提供GitHub用户名和邮箱，用于配置Git"
- [ ] "确认配置Git"

**待确认操作3**：安装trash-cli（安全删除工具）
```bash
brew install trash
```

**用户确认**：
- [ ] "确认安装trash-cli（用于安全删除文件到回收站）"

---

### 阶段4：项目初始化 (1-2小时)

**待确认操作1**：创建项目目录结构
```bash
mkdir -p ~/mac-app/mytodo/backend/src/{modules,common,utils}
mkdir -p ~/mac-app/mytodo/frontend/src/{views,components,stores}
mkdir -p ~/mac-app/mytodo/uploads
```

**用户确认**：
- [ ] "确认创建项目目录结构"

**待确认操作2**：初始化Git仓库
```bash
cd ~/mac-app/mytodo
git init
git add .
git commit -m "Initial commit: Project structure"
```

**用户确认**：
- [ ] "确认初始化Git仓库"

**待确认操作3**：初始化后端项目
```bash
cd ~/mac-app/mytodo/backend
npm init -y
npm install @nestjs/common @nestjs/core @nestjs/platform-express
npm install -D @nestjs/cli typescript
```

**用户确认**：
- [ ] "确认初始化NestJS后端项目（会安装npm包）"

**待确认操作4**：初始化前端项目
```bash
cd ~/mac-app/mytodo/frontend
npm create vue@latest .
# 选择：TypeScript, Vue Router, Pinia, ESLint
```

**用户确认**：
- [ ] "确认初始化Vue3前端项目（会安装npm包）"

---

## 📋 Week 1 Day 2-3 (预计4-6小时)

### 阶段5：后端基础开发

**待确认操作1**：创建数据库连接配置
```bash
# 创建 backend/.env 文件
cat > ~/mac-app/mytodo/backend/.env << 'ENV'
DB_HOST=虚拟机IP地址
DB_PORT=5432
DB_NAME=mytodo
DB_USER=mytodo
DB_PASSWORD=your_password
REDIS_HOST=虚拟机IP地址
REDIS_PORT=6379
OLLAMA_HOST=localhost
OLLAMA_PORT=11434
OLLAMA_MODEL=gemma3:4b
ENV
```

**用户确认**：
- [ ] "请提供虚拟机IP地址，用于配置数据库连接"
- [ ] "确认创建后端环境变量配置文件"

**待确认操作2**：安装后端依赖
```bash
cd ~/mac-app/mytodo/backend
npm install typeorm pg redis @nestjs/typeorm @nestjs/config
npm install class-validator class-transformer
npm install -D @types/node jest @nestjs/testing
```

**用户确认**：
- [ ] "确认安装后端依赖包（TypeORM, PostgreSQL驱动等）"

---

### 阶段6：连接测试

**待确认操作**：测试所有连接
```bash
# 测试PostgreSQL连接
psql -h 虚拟机IP -U mytodo -d mytodo -c "SELECT 1;"

# 测试Redis连接
redis-cli -h 虚拟机IP ping

# 测试Ollama
curl http://localhost:11434/api/tags
```

**用户确认**：
- [ ] "测试所有服务连接是否正常"

---

## ✅ Week 1 完成标准

### 必须完成
- [ ] PostgreSQL在虚拟机运行正常
- [ ] Redis在虚拟机运行正常
- [ ] Node.js在macOS安装完成
- [ ] Git配置完成
- [ ] 后端项目初始化完成
- [ ] 前端项目初始化完成
- [ ] 后端能连接PostgreSQL
- [ ] 后端能连接Redis
- [ ] 后端能连接Ollama

### 文档更新
- [ ] 更新开发进程追踪.md（Day 1完成）
- [ ] 更新开发进程追踪.md（Day 2-3完成）
- [ ] 记录遇到的问题和解决方案

---

## 📞 用户信息需求

在Week 1开始前，需要用户提供：

1. **虚拟机连接信息**
   - IP地址：?
   - 用户名：?
   - 密码或SSH密钥：?

2. **GitHub信息**
   - 用户名：?
   - 邮箱：?

3. **数据库密码**
   - PostgreSQL密码：?（建议使用强密码）

4. **确认事项**
   - 确认使用方案A（虚拟机数据库）
   - 确认Week 1开始时间

---

**状态**：⏸️ 等待用户提供信息并确认开始

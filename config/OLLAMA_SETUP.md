# Ollama 配置指南

> **创建日期**：2026年2月12日  
> **最后更新**：2026年2月12日

---

## 🎯 模型选择确认

### 主模型：Qwen3

**选择理由**：
- ✅ 比qwen2.5更新的版本
- ✅ 中文理解和生成能力更强
- ✅ 代码生成和推理能力提升
- ✅ 本地运行效率高

**模型规格**：
- 模型名称：`qwen3:7b`（或 `qwen3:14b`）
- 参数规模：70亿参数（可选140亿）
- 磁盘占用：约4.5GB（7b版本）
- 内存占用：约8GB运行内存

### 备用模型

| 模型 | 用途 | 磁盘占用 |
|------|------|----------|
| qwen3:7b | 主模型，日常处理 | ~4.5GB |
| nomic-embed-text | 文本向量化（搜索用） | ~500MB |

---

## 📋 安装步骤（Week 1 Day 2-3）

### 1. 启动Ollama容器

```bash
# 在CentOS虚拟机中执行
podman-compose up -d ollama
```

### 2. 下载Qwen3模型（等待用户确认）

**⚠️ 注意**：下载模型需要约4.5GB磁盘空间和良好的网络

```bash
# 下载Qwen3 7B模型
podman exec -it mytodo-ollama ollama pull qwen3:7b

# 下载向量化模型（可选，用于搜索）
podman exec -it mytodo-ollama ollama pull nomic-embed-text
```

**下载时间**：
- 7B模型：约10-30分钟（取决于网络速度）
- 14B模型：约20-60分钟

### 3. 验证安装

```bash
# 查看已安装的模型
podman exec -it mytodo-ollama ollama list

# 测试模型
podman exec -it mytodo-ollama ollama run qwen3:7b

# 输入测试："你好，请介绍一下自己"
```

---

## ⚙️ 模型配置

### 后端配置（.env文件）

```env
# Ollama服务地址（虚拟机IP）
OLLAMA_HOST=192.168.64.x
OLLAMA_PORT=11434

# 默认模型
OLLAMA_MODEL=qwen3:7b

# 备用模型
OLLAMA_FALLBACK_MODEL=qwen3:7b

# 超时设置
OLLAMA_TIMEOUT=30000
```

### 性能优化

**内存优化**：
- 7B模型推荐8GB+内存
- 如内存不足，可使用4位量化版本（损失一些精度）

**响应优化**：
- 首次加载较慢（需要加载模型到内存）
- 后续请求更快
- 保持服务运行，避免频繁冷启动

---

## 📊 模型能力测试

### 测试用例（Week 1验证）

**1. 内容总结测试**：
```
输入："今天下午跟张三开会讨论了龙生公司的财务报表，发现几个数字对不上"
期望输出：标题="龙生公司财务会议"，标签=["会议", "财务", "张三"]
```

**2. 分类建议测试**：
```
输入："刚才健身了1小时，练了胸肌和背肌"
期望输出：分类建议="个人/健康"
```

**3. 时间解析测试**：
```
输入："上周四完成的"
期望输出：解析为具体日期
```

---

## 🔄 模型更新

### 检查更新

```bash
# 查看本地模型版本
podman exec mytodo-ollama ollama list

# 更新模型（如有新版本）
podman exec mytodo-ollama ollama pull qwen3:7b
```

### 切换模型版本

如需使用其他模型：
```bash
# 下载其他版本
podman exec mytodo-ollama ollama pull qwen3:14b  # 更大更强的版本
podman exec mytodo-ollama ollama pull llama2:7b  # 英文模型

# 在系统设置中切换默认模型
```

---

## ✅ 安装前确认清单

在Week 1下载模型前，需要确认：

- [ ] 虚拟机磁盘空间充足（>10GB）
- [ ] 网络连接良好（下载4.5GB+）
- [ ] 用户确认使用qwen3模型
- [ ] 了解下载所需时间
- [ ] 确认使用7B还是14B版本

---

**模型下载将在 Week 1 Day 2-3 执行，等待用户确认。**

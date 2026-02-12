# Git 配置指南

> **创建日期**：2026年2月12日  
> **最后更新**：2026年2月12日

---

## ✅ GitHub 账号信息

- **账号状态**：✅ 用户已有GitHub账号
- **配置时机**：Week 1 创建代码仓库时
- **使用方式**：需要时用户提供，用于：
  - 推送代码到远程仓库
  - 代码版本管理
  - 协作开发（后续可能）

---

## 📋 Git 配置步骤（Week 1 执行）

### 1. 基础配置（需要用户提供信息）

```bash
# 配置用户名（用户提供GitHub用户名）
git config --global user.name "你的GitHub用户名"

# 配置邮箱（用户提供GitHub注册邮箱）
git config --global user.email "你的GitHub注册邮箱"

# 配置默认编辑器
git config --global core.editor "code --wait"

# 配置默认分支名
git config --global init.defaultBranch main
```

### 2. 可选配置（SSH密钥）

如果使用SSH方式连接GitHub：

```bash
# 生成SSH密钥（如果还没有）
ssh-keygen -t ed25519 -C "你的GitHub邮箱"

# 添加到ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# 复制公钥到GitHub设置中
cat ~/.ssh/id_ed25519.pub
```

### 3. 项目仓库初始化

```bash
cd ~/mac-app/mytodo

# 初始化Git仓库
git init

# 添加所有文件
git add .

# 提交初始版本
git commit -m "Initial commit: Project setup"

# 添加远程仓库（需要用户在GitHub创建仓库后）
git remote add origin https://github.com/你的用户名/mytodo.git

# 推送到远程
git push -u origin main
```

---

## 🔐 安全提醒

**密码管理**：
- ❌ 绝不在配置文件中保存GitHub密码
- ❌ 绝不在代码中硬编码敏感信息
- ✅ 使用SSH密钥或GitHub Token进行认证
- ✅ Token使用环境变量管理

**GitHub Token配置（如需要）**：
```bash
# 在用户目录创建环境变量文件
echo 'export GITHUB_TOKEN="你的Token"' >> ~/.bash_profile
source ~/.bash_profile
```

---

## 📝 提交规范

**提交信息格式**：
```
<type>: <subject>

<body>
```

**类型说明**：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

**示例**：
```bash
git commit -m "feat: 添加用户登录功能

- 实现JWT认证
- 添加登录接口
- 添加登录页面"
```

---

## ✅ 安装前确认清单

在Week 1配置Git前，需要确认：

- [ ] 用户提供GitHub用户名
- [ ] 用户提供GitHub注册邮箱
- [ ] 确认使用HTTPS还是SSH连接
- [ ] 如使用SSH，确认已生成密钥
- [ ] 在GitHub创建远程仓库（可选，可以先本地开发）

---

**配置将在 Week 1 Day 1 执行，等待用户确认提供信息。**

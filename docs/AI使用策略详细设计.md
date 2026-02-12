# 久记 - AI使用策略详细设计

> **文档创建时间**：2026年2月11日  
> **最后更新时间**：2026年2月12日  
> **目的**：明确Ollama和API调用的触发条件，实现成本可控  

---

## 🎯 AI服务分层策略

### 三层架构

```
用户请求
    ↓
【第一层】规则引擎（零成本）
    - 正则匹配、关键词提取
    - 简单时间解析
    - 基础分类判断
    ↓ 无法处理
【第二层】Ollama本地（零成本）
    - 内容总结
    - 标签提取
    - 分类建议
    - 简单意图识别
    ↓ 无法处理或复杂度>阈值
【第三层】API调用（按量付费）
    - 深度规律分析
    - 复杂关联挖掘
    - 多轮推理
```

---

## 🤖 触发API调用的具体条件

### 明确使用Ollama的场景（不调用API）

| 任务类型 | 示例 | 处理方案 | 成本 |
|---------|------|---------|------|
| **内容总结** | "下午跟张三开会讨论了财务报表" → 总结为"财务会议" | Ollama | ¥0 |
| **标签提取** | 提取关键词："会议"、"财务"、"张三" | Ollama | ¥0 |
| **分类建议** | 建议分类："工作/龙生/财务" | Ollama | ¥0 |
| **简单时间解析** | "昨天"、"3天前"、"上周四" | 规则引擎 | ¥0 |
| **基础查询理解** | "查一下上周的工作" → 理解为查询 | Ollama | ¥0 |
| **情绪识别** | 文本情绪倾向分析 | Ollama | ¥0 |

**占比预估**：90%的请求

### 明确调用API的场景（付费）

#### 条件1：规律发现分析（必须API）

**触发条件**：
- 用户数据量 > 50条记录
- 需要进行周期性规律分析
- 需要挖掘关联规律

**具体场景**：
```
场景：分析用户过去2个月的工作规律
- 是否每周一上午做周报？
- 是否每3天健身一次？
- 完成任务A后是否通常做任务B？

复杂度：★★★★★
需要：深度分析、统计计算、模式识别
调用：DeepSeek API
成本：约0.02-0.05元/次
频率：每周1次（后台自动运行）
```

#### 条件2：复杂自然语言查询（可能API）

**触发条件**：
- 查询涉及多维度组合
- 需要理解复杂语义
- 规则引擎和Ollama无法准确理解

**具体场景**：
```
简单查询（Ollama处理）：
"查一下上周的工作" → Ollama理解

复杂查询（需要API）：
"找出我最近3个月在龙生公司财务方面做的工作，
 特别是那些涉及发票且金额超过1000元的项目"
 → DeepSeek API理解查询意图并转换为SQL

复杂度：★★★★☆
成本：约0.01-0.03元/次
频率：约10%的查询
```

#### 条件3：多轮推理对话（可能API）

**触发条件**：
- 需要3轮以上推理
- 涉及复杂逻辑判断
- Ollama 7B模型无法准确处理

**具体场景**：
```
简单对话（Ollama）：
用户："记录会议"
久记："什么会议？"
用户："财务会议"
→ Ollama处理

复杂对话（需要API）：
用户："分析一下我最近的效率变化"
久记："需要分析哪些维度？
       1. 工作时间分布
       2. 任务完成率
       3. 类别切换频率"
用户："全部都要"
久记：[生成详细分析报告]
→ DeepSeek API处理

复杂度：★★★★★
成本：约0.03-0.08元/次
频率：约5%的对话
```

#### 条件4：行为预测和建议（建议API）

**触发条件**：
- 基于历史数据预测未来行为
- 提供个性化建议
- 需要深度理解用户习惯

**具体场景**：
```
场景：提醒用户今天该做什么
- 根据历史规律判断今天应该做周报
- 根据deadline预测紧急任务
- 根据习惯建议最佳工作时间

复杂度：★★★★☆
成本：约0.02-0.05元/次
频率：每天1-2次
```

### 复杂度评估矩阵

| 任务 | 数据量 | 逻辑复杂度 | 推理深度 | 推荐服务 | 成本 |
|------|--------|-----------|---------|---------|------|
| 内容总结 | 小 | 低 | 1轮 | Ollama | ¥0 |
| 标签提取 | 小 | 低 | 1轮 | Ollama | ¥0 |
| 简单查询 | 小 | 中 | 1轮 | Ollama | ¥0 |
| 规律发现 | 大 | 高 | 多轮 | API | ¥0.02-0.05 |
| 复杂查询 | 中 | 高 | 2-3轮 | API | ¥0.01-0.03 |
| 行为预测 | 大 | 高 | 多轮 | API | ¥0.02-0.05 |
| 智能建议 | 中 | 高 | 2-3轮 | API | ¥0.02-0.05 |

---

## ⚙️ 可配置的API设置

### 配置项设计

```typescript
interface AIServiceConfig {
  // 服务提供商配置
  provider: 'deepseek' | 'openai' | 'anthropic' | 'custom';
  
  // API密钥（加密存储）
  apiKey: string;
  
  // API基础URL
  baseUrl: string;
  
  // 使用的模型
  model: string;
  
  // 成本控制设置
  costControl: {
    dailyQuota: number;      // 每日调用上限（默认100次）
    monthlyBudget: number;   // 月预算上限（默认50元）
    maxTokensPerCall: number; // 单次最大token（默认2000）
  };
  
  // 触发API的阈值设置
  triggers: {
    enablePatternAnalysis: boolean;     // 是否启用规律发现（默认true）
    enableComplexQuery: boolean;        // 是否启用复杂查询（默认true）
    enableBehaviorPrediction: boolean;  // 是否启用行为预测（默认true）
    patternAnalysisThreshold: number;   // 规律分析数据量阈值（默认50条）
  };
  
  // 缓存设置
  cache: {
    enabled: boolean;        // 是否启用结果缓存（默认true）
    ttl: number;             // 缓存时间（默认24小时）
  };
}
```

### 配置示例

```json
{
  "aiService": {
    "provider": "deepseek",
    "apiKey": "sk-xxxxxxxxxxxx",
    "baseUrl": "https://api.deepseek.com/v1",
    "model": "deepseek-chat",
    "costControl": {
      "dailyQuota": 100,
      "monthlyBudget": 5000,
      "maxTokensPerCall": 2000
    },
    "triggers": {
      "enablePatternAnalysis": true,
      "enableComplexQuery": true,
      "enableBehaviorPrediction": true,
      "patternAnalysisThreshold": 50
    },
    "cache": {
      "enabled": true,
      "ttl": 86400
    }
  }
}
```

### 支持的服务提供商

| 提供商 | baseUrl | 模型示例 | 说明 |
|--------|---------|---------|------|
| **DeepSeek** | https://api.deepseek.com/v1 | deepseek-chat | 中文强，性价比高 |
| **OpenAI** | https://api.openai.com/v1 | gpt-3.5-turbo, gpt-4 | 国际通用 |
| **Anthropic** | https://api.anthropic.com | claude-3-haiku, claude-3-sonnet | 推理强 |
| **自定义** | 用户填写 | 用户填写 | 私有化部署 |

---

## 💰 成本控制机制

### 实时成本监控

```typescript
class AICostController {
  // 每日调用计数
  private dailyCount: number = 0;
  
  // 每月成本累计（单位：分）
  private monthlyCost: number = 0;
  
  // 检查是否超出限额
  async checkQuota(): Promise<boolean> {
    const config = await this.getConfig();
    
    if (this.dailyCount >= config.costControl.dailyQuota) {
      console.log('超出每日限额，暂停API调用');
      return false;
    }
    
    if (this.monthlyCost >= config.costControl.monthlyBudget) {
      console.log('超出月预算，暂停API调用');
      return false;
    }
    
    return true;
  }
  
  // 记录API调用成本
  async recordUsage(tokens: number) {
    // 计算成本（DeepSeek约0.001元/1K tokens）
    const cost = Math.ceil(tokens * 0.001);
    this.monthlyCost += cost;
    this.dailyCount++;
    
    // 保存到数据库
    await this.saveUsageLog({
      date: new Date(),
      tokens: tokens,
      cost: cost,
      model: this.config.model
    });
  }
}
```

### 成本预警

```typescript
// 当达到预算的80%时发出警告
if (monthlyCost > monthlyBudget * 0.8) {
  await this.sendAlert({
    type: 'cost_warning',
    message: `本月AI调用成本已达 ${monthlyCost/100}元，预算 ${monthlyBudget/100}元`
  });
}
```

---

## 🔄 降级策略

### 当API不可用时

```
场景：API调用失败或超出预算
    ↓
尝试降级到Ollama
    ↓
如果Ollama可以处理 → 使用Ollama（可能准确度降低）
    ↓
如果Ollama无法处理 → 返回友好提示：
"当前AI分析功能暂时不可用，请稍后再试
 或使用简单查询方式"
```

### 当Ollama不可用时

```
场景：Ollama服务未启动
    ↓
使用规则引擎兜底
    ↓
基础功能仍可工作（关键词提取、简单分类）
    ↓
提示用户："本地AI服务未启动，部分智能功能受限"
```

---

## 📊 预期成本分析

### 场景模拟（单用户）

**轻度使用**（每天5条记录）：
- Ollama处理：4-5次/天（¥0）
- API调用：0-1次/天（¥0.02）
- **月度成本：约0-0.6元**

**中度使用**（每天15条记录）：
- Ollama处理：12-13次/天（¥0）
- API调用：2-3次/天（¥0.06）
- **月度成本：约1.8元**

**重度使用**（每天30条记录）：
- Ollama处理：25-27次/天（¥0）
- API调用：3-5次/天（¥0.15）
- **月度成本：约4.5元**

### 成本优化建议

1. **调整阈值**：增加规律分析的数据量阈值（50→100），减少API调用频率
2. **关闭非必需功能**：关闭行为预测，只保留规律发现
3. **使用缓存**：开启结果缓存，避免重复分析
4. **选择低成本模型**：使用deepseek-chat而非gpt-4

---

## ✅ 总结

### 明确的触发条件

**调用API的情况**（有明确标准）：
1. ✅ 规律发现分析（数据量>50条）
2. ✅ 复杂自然语言查询（多维度组合）
3. ✅ 多轮推理对话（>3轮）
4. ✅ 行为预测和建议（个性化分析）

**使用Ollama的情况**（90%场景）：
1. ✅ 内容总结
2. ✅ 标签提取
3. ✅ 分类建议
4. ✅ 简单查询理解
5. ✅ 基础时间解析

### 可配置项

- ✅ API服务提供商（DeepSeek/OpenAI/Anthropic/自定义）
- ✅ 每日调用限额
- ✅ 月预算上限
- ✅ 触发API的功能开关
- ✅ 规律分析数据量阈值
- ✅ 结果缓存设置

**预计月度成本**：¥0-5元（根据使用强度）

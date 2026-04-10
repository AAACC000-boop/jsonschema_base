# JSON Schema Form Builder

一个基于 NestJS + Vue3 + TypeScript + SQLite 的 JSON Schema 表单构建器。

## 功能特性

- ✅ 用户登录（无需密码，输入用户名即可）
- ✅ 创建和管理表单模板
- ✅ 支持 6 种字段类型：string、number、boolean、select、textarea、array<string>
- ✅ 字段支持：key、label、required、defaultValue、placeholder、validators
- ✅ 动态表单渲染
- ✅ 前后端双重数据校验
- ✅ Schema 版本管理与兼容性检查
- ✅ 表单记录的提交、查看、编辑
- ✅ 5 个代表性 Schema 示例

## 技术栈

### 后端
- NestJS
- TypeORM
- SQLite
- TypeScript（严格模式）

### 前端
- Vue 3
- Vue Router
- Pinia
- TypeScript（严格模式）
- Vite

## 项目结构

```
jsonscheme/
├── backend/                    # 后端项目
│   ├── src/
│   │   ├── common/            # 公共模块
│   │   │   ├── constants/     # 常量定义
│   │   │   ├── exceptions/    # 异常类
│   │   │   ├── filters/       # 过滤器
│   │   │   ├── interfaces/    # 接口定义
│   │   │   ├── types/         # 类型定义
│   │   │   └── utils/         # 工具类
│   │   ├── modules/           # 业务模块
│   │   │   ├── user/          # 用户模块
│   │   │   ├── form-template/ # 表单模板模块
│   │   │   ├── form-record/   # 表单记录模块
│   │   │   └── schema-validation/ # Schema验证服务
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
│
└── frontend/                   # 前端项目
    ├── src/
    │   ├── components/        # 组件
    │   │   ├── SchemaEditor.vue    # Schema编辑器
    │   │   └── DynamicForm.vue     # 动态表单渲染
    │   ├── layouts/           # 布局
    │   ├── router/            # 路由
    │   ├── services/          # API服务
    │   ├── stores/            # 状态管理
    │   ├── types/             # 类型定义
    │   ├── views/             # 页面视图
    │   └── data/              # 数据文件
    │       └── schema-examples.ts  # Schema示例
    └── package.json
```

## 快速开始

### 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 启动项目

```bash
# 启动后端（在 backend 目录）
npm run start:dev

# 启动前端（在 frontend 目录）
npm run dev
```

后端运行在 http://localhost:3000
前端运行在 http://localhost:5173

## API 接口

### 用户相关
- `POST /api/user/login` - 用户登录

### 表单模板
- `POST /api/form-template` - 创建模板
- `PUT /api/form-template/:id` - 更新模板
- `DELETE /api/form-template/:id` - 删除模板
- `GET /api/form-template/:id` - 获取模板详情
- `GET /api/form-template` - 获取模板列表
- `POST /api/form-template/:id/check-compatibility` - 检查Schema兼容性

### 表单记录
- `POST /api/form-record` - 创建记录
- `PUT /api/form-record/:id` - 更新记录
- `DELETE /api/form-record/:id` - 删除记录
- `GET /api/form-record/:id` - 获取记录详情
- `GET /api/form-record` - 获取记录列表

## Schema 示例

项目包含 5 个代表性 Schema 示例：

1. **用户注册表单** - 包含用户名、邮箱、年龄、性别等字段
2. **产品反馈表单** - 包含评分、类别、反馈内容、标签等字段
3. **订单信息表单** - 包含订单号、客户信息、支付方式等字段
4. **活动报名表单** - 包含参与者信息、参会场次、饮食要求等字段
5. **项目任务表单** - 包含任务名称、优先级、工时、负责人等字段

## 核心设计

### Schema 验证服务
独立的 SchemaValidationService 提供：
- Schema 结构验证
- 数据验证（支持所有字段类型和验证器）
- Schema 兼容性检查

### Schema 版本管理
- 每个模板维护 schemaVersion 字段
- Schema 不兼容变更时自动升级版本
- 记录保存时的 Schema 快照
- 查看记录时检测 Schema 变更并提示

### 统一响应格式
```typescript
{
  code: number,      // 错误码
  message: string,   // 消息
  data: any,         // 数据
  timestamp: number  // 时间戳
}
```

### 错误码设计
- 0: 成功
- 1xxx: 通用错误
- 2xxx: 用户相关错误
- 3xxx: 表单模板相关错误
- 4xxx: 表单记录相关错误
- 5xxx: Schema验证相关错误

## 开发规范

- DTO First：所有接口都有明确的 DTO 定义
- 严格 TypeScript：启用所有严格模式选项
- 模块化架构：后端采用 NestJS 模块化设计
- 文件头注释：每个文件都有文件头注释
- 方法注释：每个方法都有详细注释

## License

MIT

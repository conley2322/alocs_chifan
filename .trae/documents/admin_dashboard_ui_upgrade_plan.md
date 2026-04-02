# AdminDashboard UI 改造计划

## 目标
1. 将 UI 改为使用 Element Plus 组件库
2. 将 tab 切换改为路由切换，每次切换时重新获取数据

## 当前状态分析

### 已有条件
- `element-plus` 已在 `package.json` 中存在（版本 2.13.6）
- 当前使用 `v-if` 进行组件切换
- 路由配置在 `/admin/dashboard` 下

### 需要修改的文件
1. `src/main.js` - 引入 Element Plus
2. `src/router/index.js` - 添加子路由配置
3. `src/views/admin/AdminDashboard.vue` - 改为路由切换 + Element Plus UI
4. 各 Section 组件 - 添加数据刷新逻辑

## 实施步骤

### 步骤 1: 配置 Element Plus
**文件**: `src/main.js`
- 引入 Element Plus
- 引入 Element Plus 样式
- 使用 `app.use(ElementPlus)`

### 步骤 2: 修改路由配置
**文件**: `src/router/index.js`
- 在 `/admin/dashboard` 下添加 5 个子路由：
  - `/admin/dashboard/config` - 系统配置
  - `/admin/dashboard/import` - 导入用户
  - `/admin/dashboard/orders` - 点餐记录
  - `/admin/dashboard/statistics` - 数据统计
  - `/admin/dashboard/trend` - 点餐趋势
- 默认重定向到 `/admin/dashboard/config`

### 步骤 3: 改造 AdminDashboard.vue
**文件**: `src/views/admin/AdminDashboard.vue`
- 使用 Element Plus 的 `el-tabs` 组件
- 将 tab 按钮改为 `el-tab-pane`
- 使用 `<router-view>` 替代 `v-if` 组件切换
- 监听路由变化，切换 tab 时更新路由
- 移除组件导入（改为路由懒加载）

### 步骤 4: 创建独立的页面组件
**新建文件**:
- `src/views/admin/ConfigPage.vue` - 从 ConfigSection.vue 改造
- `src/views/admin/ImportPage.vue` - 从 UserSection.vue 改造
- `src/views/admin/OrdersPage.vue` - 从 OrdersSection.vue 改造
- `src/views/admin/StatisticsPage.vue` - 从 StatisticsSection.vue 改造
- `src/views/admin/TrendPage.vue` - 从 TrendSection.vue 改造

每个页面组件需要：
- 在 `onMounted` 中获取数据
- 使用 `onActivated` 钩子确保每次进入都刷新数据（配合 `<keep-alive>`）

### 步骤 5: 更新样式
- 移除自定义 tab 样式
- 使用 Element Plus 默认样式
- 保持整体布局风格一致

## 路由结构设计

```
/admin
├── login (登录页)
└── dashboard (后台主页)
    ├── / (重定向到 config)
    ├── config (系统配置)
    ├── import (导入用户)
    ├── orders (点餐记录)
    ├── statistics (数据统计)
    └── trend (点餐趋势)
```

## 数据刷新策略

每次路由切换时重新获取数据：
1. 使用 `onMounted` 钩子初始化数据
2. 使用 `onActivated` 钩子处理 keep-alive 场景下的数据刷新
3. 或者在路由守卫中触发数据加载

## 注意事项

1. 遵循用户规则：使用 setup 语法糖，不使用 TypeScript
2. 命名使用下划线连接，不使用连字符
3. 保持现有 API 调用方式（fetch）
4. 保持组件复用规范

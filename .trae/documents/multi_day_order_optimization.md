# 连续多天点餐功能优化计划

## 需求分析

1. **日期选择与周几选择二选一**：用户只能选择一种方式，通过Tab切换
2. **日期组件使用Element Plus**：默认今天，禁止选择过去的日期
3. **管理员页面增强**：显示用户是单天还是多天点餐，多天点餐的记录全部展示，支持取消/修改
4. **用户端日历视图**：显示日历，标注已订餐日期，历史记录也展示在日历中
5. **UI设计规范**：简洁亮色页面，遵循UI UX Pro Max规范

---

## 一、后端修改

### 1.1 数据库 - 添加 `batch_id` 字段
- **文件**: `backend/database/migrate_db.js`（新建迁移脚本）
- **改动**: 给 `orders` 表添加 `batch_id` 字段（TEXT类型），用于标识同一次批量点餐的订单组
- 每次批量点餐生成一个唯一的 `batch_id`（如 `batch_20260418_123456`），同一次提交的多个日期订单共享同一个 `batch_id`
- 单天点餐的 `batch_id` 为 `null`

### 1.2 修改 `create_orders_batch` 模型
- **文件**: `backend/models/order/create_orders_batch.js`
- **改动**: 插入订单时增加 `batch_id` 字段

### 1.3 修改 `create_order` 控制器
- **文件**: `backend/controllers/order/create_order.js`
- **改动**: 批量点餐时生成 `batch_id`，传递给模型

### 1.4 新增获取用户多天订餐状态的接口
- **文件**: `backend/models/order/get_user_orders_by_date_range.js`（新建）
- **功能**: 查询用户在指定日期范围内的所有订单，用于日历展示
- **文件**: `backend/controllers/order/get_user_orders_calendar.js`（新建）
- **功能**: 返回用户未来一段时间的订餐日期列表

### 1.5 修改 `get_user_order_status` 控制器
- **文件**: `backend/controllers/order/get_user_order_status.js`
- **改动**: 除了返回今日是否已点餐，还返回用户未来几天的订餐日期列表

### 1.6 修改 `get_orders` 控制器（管理员端）
- **文件**: `backend/controllers/order/get_orders.js`
- **改动**: 返回数据中增加 `batch_id` 字段，管理员可以识别批量点餐

### 1.7 新增路由
- **文件**: `backend/routes/order.js`
- **改动**: 添加 `GET /api/orders/calendar` 路由

---

## 二、前端用户端修改

### 2.1 UserDashboard.vue - Tab切换日期/周几选择
- **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`
- **改动**:
  - 添加 `el-tabs` 组件，两个tab：「按日期选择」和「按周几选择」
  - 按日期选择Tab：使用 `el-date-picker` 的 `type="daterange"` 组件，设置 `disabled-date` 禁止选择过去日期，默认起始日期为今天
  - 按周几选择Tab：使用 `el-checkbox-group` + `el-checkbox`，选择周几后自动计算从今天开始的未来N天（默认30天）内匹配的日期
  - 两种模式互斥，只选一种生效

### 2.2 UserDashboard.vue - 日历视图组件
- **文件**: `vue3/src/components/OrderCalendar.vue`（新建组件）
- **功能**:
  - 使用Element Plus的 `el-calendar` 组件
  - 在日历每个日期格中显示订餐状态标记（绿色圆点/文字"已订餐"）
  - 点击日期可查看当天订餐详情
  - 日历范围默认显示当月
  - 已订餐日期显示绿色标记，未订餐日期无标记
  - 过去日期灰显

### 2.3 UserDashboard.vue - 整合日历到页面
- **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`
- **改动**:
  - 在页面下方添加日历卡片区域
  - 替换原来的"历史点餐记录"表格为日历视图
  - 保留历史记录的表格视图作为可切换选项

### 2.4 UI设计规范（简洁亮色）
- 配色方案：
  - 主色：`#409eff`（Element Plus默认蓝）
  - 成功色：`#67c23a`
  - 背景色：`#f5f7fa`
  - 卡片背景：`#ffffff`
  - 文字色：`#303133` / `#606266` / `#909399`
- 卡片圆角：`8px`
- 阴影：`0 2px 12px rgba(0,0,0,0.08)`
- 间距统一：`16px` / `24px`
- 禁止紫色渐变背景

---

## 三、前端管理员端修改

### 3.1 OrdersPage.vue - 显示批量点餐标识
- **文件**: `vue3/src/views/admin/management/OrdersPage.vue`
- **改动**:
  - 订单表格增加「订餐类型」列：显示"单天"或"多天(批量)"
  - 批量点餐的记录增加 `batch_id` 显示
  - 同一批次的订单用相同背景色高亮或添加分组标识

### 3.2 OrdersPage.vue - 批量操作
- **改动**:
  - 添加"批量取消"功能：选择同一 `batch_id` 的所有订单一起取消
  - 修改订单对话框增加"修改此批次所有订单"选项
  - 删除确认时提示"此订单属于批量点餐，是否同时取消同批次其他日期的订单"

### 3.3 OrdersPage.vue - 日期范围筛选增强
- **改动**:
  - 支持日期范围筛选（不只是单日）
  - 使用 `el-date-picker` 的 `type="daterange"`

---

## 四、实施步骤

### 步骤1：后端数据库迁移
1. 创建 `migrate_db.js`，添加 `batch_id` 字段到 orders 表
2. 修改 `create_orders_batch.js`，插入时包含 `batch_id`
3. 修改 `create_order.js` 控制器，生成 `batch_id`

### 步骤2：后端新增接口
1. 创建 `get_user_orders_by_date_range.js` 模型
2. 创建 `get_user_orders_calendar.js` 控制器
3. 修改 `get_user_order_status.js`，返回多天订餐状态
4. 添加路由

### 步骤3：前端用户端 - Tab切换
1. 重构 `UserDashboard.vue` 的日期选择区域
2. 使用 `el-tabs` + `el-tab-pane` 实现Tab切换
3. 日期Tab使用 `el-date-picker type="daterange"`
4. 周几Tab使用 `el-checkbox-group`

### 步骤4：前端用户端 - 日历组件
1. 创建 `OrderCalendar.vue` 组件
2. 使用 `el-calendar` 展示日历
3. 在日期格中渲染订餐状态标记
4. 整合到 `UserDashboard.vue`

### 步骤5：前端管理员端增强
1. 修改 `OrdersPage.vue` 表格，增加订餐类型列
2. 添加批量操作功能
3. 增强日期筛选

### 步骤6：UI优化
1. 统一配色和间距
2. 确保亮色简洁风格
3. 响应式适配

---

## 五、关键文件清单

### 后端新建文件
- `backend/database/migrate_db.js` - 数据库迁移
- `backend/models/order/get_user_orders_by_date_range.js` - 日期范围查询模型
- `backend/controllers/order/get_user_orders_calendar.js` - 日历数据控制器

### 后端修改文件
- `backend/models/order/create_orders_batch.js` - 添加batch_id
- `backend/controllers/order/create_order.js` - 生成batch_id
- `backend/controllers/order/get_user_order_status.js` - 返回多天状态
- `backend/controllers/order/get_orders.js` - 返回batch_id
- `backend/routes/order.js` - 新增路由

### 前端新建文件
- `vue3/src/components/OrderCalendar.vue` - 日历组件

### 前端修改文件
- `vue3/src/views/user/dashboard/UserDashboard.vue` - Tab切换 + 日历整合
- `vue3/src/views/admin/management/OrdersPage.vue` - 管理员增强

# 添加订单金额字段 - 实现计划

## 需求分析
1. 在 orders 表中添加 amount 字段
2. 创建订单时保存金额到数据库
3. 用户历史记录显示实际金额（从订单数据中获取）
4. 管理员订单页面显示实际金额（从订单数据中获取）
5. 保留 UserDashboard.vue 中的距离入职天数显示

---

## [ ] Task 1: 创建数据库迁移文件，给 orders 表添加 amount 字段
- **Priority**: P0
- **Depends On**: None
- **Description**: 创建新的数据库迁移脚本，在 orders 表中添加 amount 字段
- **Success Criteria**: orders 表成功添加 amount 字段
- **Test Requirements**:
  - `programmatic` TR-1.1: 执行迁移脚本后，查询数据库确认 amount 字段存在
  - `programmatic` TR-1.2: 确认迁移脚本可以安全执行

---

## [ ] Task 2: 修改后端 create_order 模型，保存 amount
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 修改 create_order.js 模型，接受并保存 amount 参数
- **Success Criteria**: 创建订单时 amount 字段被正确保存
- **Test Requirements**:
  - `programmatic` TR-2.1: 修改模型函数签名，添加 amount 参数
  - `programmatic` TR-2.2: 修改 SQL INSERT 语句，包含 amount 字段

---

## [ ] Task 3: 修改后端 create_order 控制器，计算并传递 amount
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 修改 create_order.js 控制器，创建订单前计算金额并传递给模型
- **Success Criteria**: 创建订单时正确计算并保存金额
- **Test Requirements**:
  - `programmatic` TR-3.1: 在控制器中添加金额计算逻辑（复用现有的 calculate_amount 逻辑）
  - `programmatic` TR-3.2: 将计算出的金额传递给 create_order_model

---

## [ ] Task 4: 修改后端导出模型，读取 amount 字段
- **Priority**: P1
- **Depends On**: Task 1
- **Description**: 修改 get_all_orders_export.js，从订单表读取 amount 字段
- **Success Criteria**: 导出功能可以正确获取订单金额
- **Test Requirements**:
  - `programmatic` TR-4.1: 修改 SQL 查询，包含 o.amount 字段

---

## [ ] Task 5: 修改后端导出控制器，直接使用订单 amount
- **Priority**: P1
- **Depends On**: Task 4
- **Description**: 修改 export_orders.js，直接使用订单中的 amount 字段而不是重新计算
- **Success Criteria**: 导出 Excel 使用订单表中保存的实际金额
- **Test Requirements**:
  - `programmatic` TR-5.1: 修改导出数据逻辑，使用 order.amount 而不是 calculate_amount

---

## [ ] Task 6: 修改后端 get_orders_paginated 模型，读取 amount 字段
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 修改 get_orders_paginated.js，从订单表读取 amount 字段
- **Success Criteria**: 分页查询可以正确获取订单金额
- **Test Requirements**:
  - `programmatic` TR-6.1: 修改 SQL 查询，包含 o.amount 字段

---

## [ ] Task 7: 修改管理员 OrdersPage.vue，使用订单 amount
- **Priority**: P0
- **Depends On**: Task 6
- **Description**: 修改 OrdersPage.vue，直接显示订单中的 amount 字段而不是重新计算
- **Success Criteria**: 管理员订单页面显示实际保存的金额
- **Test Requirements**:
  - `programmatic` TR-7.1: 修改表格列，直接使用 row.amount 而不是 calculate_amount
  - `human-judgement` TR-7.2: 打开管理员订单页面，确认金额正确显示

---

## [ ] Task 8: 修改后端 get_orders_by_user 模型，读取 amount 字段
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 修改 get_orders_by_user.js，从订单表读取 amount 字段
- **Success Criteria**: 用户历史记录查询可以正确获取订单金额
- **Test Requirements**:
  - `programmatic` TR-8.1: 修改 SQL 查询，包含 amount 字段

---

## [ ] Task 9: 修改用户 UserDashboard.vue，使用订单 amount
- **Priority**: P0
- **Depends On**: Task 8
- **Description**: 修改 UserDashboard.vue，历史记录直接显示订单中的 amount 字段
- **Success Criteria**: 用户历史记录显示实际保存的金额
- **Test Requirements**:
  - `programmatic` TR-9.1: 修改历史记录表格，直接使用 order.amount
  - `human-judgement` TR-9.2: 打开用户历史记录，确认金额正确显示

---

## 实现顺序建议
1. Task 1: 创建数据库迁移
2. Task 2-3: 修改创建订单逻辑
3. Task 6-7: 修改管理员订单页面
4. Task 8-9: 修改用户历史记录
5. Task 4-5: 修改导出功能（可选）

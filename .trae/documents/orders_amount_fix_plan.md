# 点餐记录金额显示修复计划

## 需求分析

用户希望 OrdersPage.vue 中显示的金额数据与 UserDashboard.vue 中用户看到的金额一致。

### 当前状态

* **UserDashboard.vue**: 用户金额来自 `localStorage.getItem('user_amount')`，用户登录时从后端获取

* **OrdersPage.vue**: 金额来自订单关联的 users 表的 `amount` 字段

* **后端**: 已通过 LEFT JOIN users 表获取 amount 字段

### 问题

1. 某些订单的用户可能已被删除，导致 amount 为 null
2. 需要确保金额数据正确显示

## 实施步骤

### 步骤 1: 检查后端数据返回

确认后端 order\_model.js 的查询正确返回用户金额

### 步骤 2: 修改前端显示逻辑

确保 OrdersPage.vue 正确显示金额，样式与 UserDashboard.vue 一致

### 步骤 3: 确认导出功能

确认导出 Excel 包含正确的金额字段

## 涉及文件

* `backend/models/order_model.js` - 已修改，通过 JOIN 获取金额

* `backend/controllers/order_controller.js` - 已修改，导出包含金额

* `vue3/src/views/admin/OrdersPage.vue` - 前端显示

## 注意事项

* 如果用户被删除，金额会显示为 ¥0

* 后端服务需要重启才能生效


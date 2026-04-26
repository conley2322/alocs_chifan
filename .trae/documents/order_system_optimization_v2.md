# 点餐系统优化计划 - 第二轮

## 需求清单

1. 日历使用中文
2. 日历上可取消未来日期的订餐，今天及之前不可取消
3. 按周几选择逻辑修复：只选周一周二周三，不应显示13天
4. 用户可修改未来提前点餐的备注
5. 欢迎卡片+金额卡片布局改为左右排列
6. 两种点餐模式：今日点餐 / 连续多天点餐（多天才有Tab切换）
7. 连续多天点餐前弹出确认对话框，显示日期列表和可编辑备注
8. 组件化抽离
9. 所有消息提示使用 Element Plus 的 ElMessage

***

## 一、日历中文化

### 1.1 安装中文语言包

* **文件**: `vue3/src/main.js`

* **改动**: 引入 `element-plus/dist/locale/zh-cn.mjs`，在 `app.use(ElementPlus, { locale: zhCn })` 中设置

### 1.2 el-calendar 中文

* Element Plus 的 `el-calendar` 组件配合中文 locale 会自动显示中文星期

***

## 二、日历上可取消未来订餐

### 2.1 修改 OrderCalendar.vue

* **文件**: `vue3/src/components/OrderCalendar.vue`

* **改动**:

  * 已订餐的未来日期，显示"已订餐"标记 + "取消"按钮

  * 今天及之前的已订餐日期，只显示"已订餐"标记，不显示取消按钮

  * 点击取消按钮时 emit `cancel_order` 事件，传递日期

  * 日历加载时获取完整的订单数据（包含 order\_date），而不仅仅是日期列表

### 2.2 修改日历API返回数据

* **文件**: `backend/controllers/order/get_user_orders_calendar.js`

* **改动**: 返回完整订单信息（包含 id, amount, remark, batch\_id），方便日历展示详情

***

## 三、按周几选择逻辑修复

### 3.1 问题分析

当前逻辑：从起始日期往后30天内匹配选中的周几，导致选3天可能匹配出13天（跨多周）

### 3.2 修复方案

* **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`

* **改动**:

  * 按周几选择时，改为选择"这周"或"下周"的某几天

  * 使用 `el-radio-group` 选择"本周"或"下周"

  * 选择周几后，只计算所选周内匹配的日期

  * 例如：选择"下周"+ 周一周二周三 = 只有3天

### 3.3 具体逻辑

* 本周：从本周一开始到本周日

* 下周：从下周一到下周日

* 根据选中的周几(1-5对应周一到周五)，计算该周内对应的日期

***

## 四、用户可修改未来订餐备注

### 4.1 后端 - 用户修改订单接口

* **文件**: `backend/routes/order.js`

* **改动**: 新增 `POST /api/orders/user_update` 路由（不需要admin token，只需user\_id验证）

* **新建文件**: `backend/controllers/order/user_update_order.js`

  * 接收参数：order\_id, user\_id, remark

  * 验证：只能修改自己的订单，只能修改未来日期的订单

* **新建文件**: `backend/models/order/update_order_remark.js`

  * 只更新 remark 字段

### 4.2 前端 - 修改备注功能

* **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`

* **改动**: 历史记录表格中，未来日期的订单显示"修改备注"按钮

* 点击后弹出 `el-dialog`，可编辑备注

***

## 五、欢迎卡片+金额卡片左右布局

### 5.1 修改布局

* **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`

* **改动**:

  * 将 welcome\_card 和 amount\_card 合并为一行

  * 使用 flex 布局，左侧欢迎信息，右侧金额显示

  * 移除单独的 amount\_card

### 5.2 CSS修改

* 新增 `.info_row` 样式：`display: flex; gap: 16px;`

* 左侧 `.welcome_card` 占 `flex: 1`

* 右侧 `.amount_card` 固定宽度

***

## 六、两种点餐模式

### 6.1 模式设计

* **今日点餐**：直接点餐按钮（和之前一样，点今天）

* **连续多天点餐**：展开后显示Tab切换（按日期/按周几）

### 6.2 UI实现

* 使用 `el-radio-group` 切换模式："今日点餐" / "连续多天点餐"

* 选择"今日点餐"时，直接显示点餐按钮

* 选择"连续多天点餐"时，显示Tab切换和日期选择器

***

## 七、连续多天点餐确认对话框

### 7.1 确认对话框内容

* 显示所有将要订餐的日期列表

* 每个日期旁有备注输入框，可单独设置备注

* 底部显示总天数和总金额

* 确认/取消按钮

### 7.2 实现

* **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`

* 点击"点击点餐"后，如果是多天点餐，先弹出确认对话框

* 确认后才发送请求

* 单天点餐直接发送

***

## 八、组件化抽离

### 8.1 需要抽离的组件

| 组件名                | 文件路径                                         | 说明                    |
| ------------------ | -------------------------------------------- | --------------------- |
| OrderConfirmDialog | `vue3/src/components/OrderConfirmDialog.vue` | 多天点餐确认对话框             |
| OrderEditDialog    | `vue3/src/components/OrderEditDialog.vue`    | 修改订单备注对话框（用户端和管理员端共用） |
| OrderCalendar      | `vue3/src/components/OrderCalendar.vue`      | 已有，需增强                |

### 8.2 组件接口设计

**OrderConfirmDialog**

* Props: `visible`, `order_dates`, `amount`

* Emits: `confirm`, `cancel`

* 功能：显示日期列表+备注编辑，确认后返回 `[{date, remark}]`

**OrderEditDialog**

* Props: `visible`, `order` (包含 id, order\_date, remark, amount)

* Emits: `confirm`, `cancel`

* 功能：编辑备注，确认后返回修改后的数据

***

## 九、Element Plus 消息提示

### 9.1 替换所有自定义消息

* **文件**: `vue3/src/views/user/dashboard/UserDashboard.vue`

* **改动**:

  * 移除 `order_msg`, `order_success`, `remark_msg`, `remark_success` 等自定义消息变量

  * 移除模板中的 `<p class="msg">` 元素

  * 所有成功/失败提示改用 `ElMessage.success()` / `ElMessage.error()`

  * 引入 `import { ElMessage } from 'element-plus'`

***

## 十、实施步骤

### 步骤1：main.js 中文配置

1. 引入 zh-cn locale
2. 配置 ElementPlus 使用中文

### 步骤2：修复按周几选择逻辑

1. 将周几选择改为"本周/下周" + 选择周几
2. 修复计算逻辑，只算所选周内的日期
3. 修复预览文本

### 步骤3：重构点餐模式

1. 添加今日点餐/连续多天点餐切换
2. 今日点餐直接显示按钮
3. 连续多天点餐显示Tab

### 步骤4：创建 OrderConfirmDialog 组件

1. 新建确认对话框组件
2. 显示日期列表+备注编辑
3. 整合到 UserDashboard

### 步骤5：修改布局

1. 欢迎卡片+金额卡片改为左右布局
2. 调整CSS

### 步骤6：增强日历组件

1. 日历中文化（通过步骤1的locale自动生效）
2. 未来日期显示取消按钮
3. 加载完整订单数据

### 步骤7：用户修改备注功能

1. 后端新建 user\_update\_order 接口
2. 创建 OrderEditDialog 组件
3. 历史记录中未来日期显示修改按钮

### 步骤8：消息提示替换

1. 移除自定义消息变量和模板
2. 全部改用 ElMessage

***

## 十一、关键文件清单

### 后端新建文件

* `backend/controllers/order/user_update_order.js` - 用户修改订单备注

* `backend/models/order/update_order_remark.js` - 只更新备注

### 后端修改文件

* `backend/routes/order.js` - 新增用户修改路由

* `backend/controllers/order/get_user_orders_calendar.js` - 返回完整订单数据

### 前端新建文件

* `vue3/src/components/OrderConfirmDialog.vue` - 多天点餐确认对话框

* `vue3/src/components/OrderEditDialog.vue` - 修改订单备注对话框

### 前端修改文件

* `vue3/src/main.js` - 中文locale

* `vue3/src/views/user/dashboard/UserDashboard.vue` - 主要重构

* `vue3/src/components/OrderCalendar.vue` - 增强日历


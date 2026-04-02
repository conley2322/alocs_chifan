# 前后端点餐系统 - The Implementation Plan (Decomposed and Prioritized Task List)

## [ ] Task 1: 初始化后端项目结构
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 创建Node.js后端项目基础结构
  - 初始化package.json
  - 安装必要依赖（express, sqlite3, jsonwebtoken, xlsx等）
- **Acceptance Criteria Addressed**: FR-1, FR-2, FR-3
- **Test Requirements**:
  - `programmatic` TR-1.1: 项目可以正常启动
  - `programmatic` TR-1.2: 所有依赖正确安装
- **Notes**: 确保目录结构清晰，便于后续开发

## [ ] Task 2: 设计并创建数据库
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 设计数据库表结构（用户表、管理员表、点餐记录表、配置表）
  - 创建SQLite数据库文件
  - 初始化管理员账号
- **Acceptance Criteria Addressed**: FR-1, FR-2, FR-6
- **Test Requirements**:
  - `programmatic` TR-2.1: 数据库文件成功创建
  - `programmatic` TR-2.2: 所有表结构正确创建
  - `programmatic` TR-2.3: 管理员账号初始化成功
- **Notes**: 确保表设计支持后续功能扩展

## [ ] Task 3: 实现后端认证中间件和基础API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 实现JWT认证中间件
  - 实现管理员登录API
  - 实现用户登录API
- **Acceptance Criteria Addressed**: FR-1, FR-4
- **Test Requirements**:
  - `programmatic` TR-3.1: 管理员登录返回JWT token
  - `programmatic` TR-3.2: 用户登录成功
  - `programmatic` TR-3.3: 认证中间件正确验证token
- **Notes**: 使用jsonwebtoken库实现JWT

## [ ] Task 4: 实现后端配置管理API
- **Priority**: P1
- **Depends On**: Task 3
- **Description**: 
  - 实现获取配置API
  - 实现更新配置API
  - 配置包括：金额规则、点餐时间、入职年限阈值
- **Acceptance Criteria Addressed**: FR-3
- **Test Requirements**:
  - `programmatic` TR-4.1: 可以获取当前配置
  - `programmatic` TR-4.2: 可以更新配置
  - `programmatic` TR-4.3: 配置更新后立即生效
- **Notes**: 配置存储在数据库中

## [ ] Task 5: 实现用户导入API
- **Priority**: P1
- **Depends On**: Task 4
- **Description**: 
  - 实现Excel文件上传解析
  - 实现批量用户导入
  - 根据入职时间和配置自动计算用户金额
- **Acceptance Criteria Addressed**: FR-2
- **Test Requirements**:
  - `programmatic` TR-5.1: Excel文件正确解析
  - `programmatic` TR-5.2: 用户数据成功导入数据库
  - `programmatic` TR-5.3: 用户金额根据规则正确计算
- **Notes**: 使用xlsx库处理Excel文件

## [ ] Task 6: 实现点餐相关API
- **Priority**: P1
- **Depends On**: Task 5
- **Description**: 
  - 实现获取用户信息API（含金额）
  - 实现点餐API（含时间验证）
  - 实现获取点餐记录API
- **Acceptance Criteria Addressed**: FR-5, FR-6, FR-7
- **Test Requirements**:
  - `programmatic` TR-6.1: 可以获取用户金额
  - `programmatic` TR-6.2: 在允许时间内可以点餐
  - `programmatic` TR-6.3: 在非允许时间内无法点餐
  - `programmatic` TR-6.4: 可以获取点餐记录列表
- **Notes**: 点餐时间验证使用服务器时间

## [ ] Task 7: 实现点餐记录导出API
- **Priority**: P1
- **Depends On**: Task 6
- **Description**: 
  - 实现点餐记录导出为Excel
  - 包含日期和姓名字段
- **Acceptance Criteria Addressed**: FR-8
- **Test Requirements**:
  - `programmatic` TR-7.1: 可以生成Excel文件
  - `programmatic` TR-7.2: Excel文件包含正确的数据格式
- **Notes**: 使用xlsx库生成Excel

## [ ] Task 8: 初始化前端项目
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 创建Vue3前端项目
  - 安装必要依赖（vue-router等）
  - 配置项目基础结构
- **Acceptance Criteria Addressed**: FR-1, FR-4
- **Test Requirements**:
  - `programmatic` TR-8.1: 项目可以正常启动
  - `programmatic` TR-8.2: 使用setup语法糖
  - `programmatic` TR-8.3: 不使用TypeScript
- **Notes**: 确保使用fetch进行API请求

## [ ] Task 9: 实现前端路由和基础布局
- **Priority**: P0
- **Depends On**: Task 8
- **Description**: 
  - 配置vue-router
  - 创建/admin和/user路由
  - 创建基础布局组件
- **Acceptance Criteria Addressed**: FR-1, FR-4
- **Test Requirements**:
  - `programmatic` TR-9.1: 路由配置正确
  - `programmatic` TR-9.2: /admin和/user可以正常访问
  - `human-judgement` TR-9.3: 布局简洁美观
- **Notes**: 实现路由守卫保护管理员页面

## [ ] Task 10: 实现管理员登录和后台界面
- **Priority**: P1
- **Depends On**: Task 3, Task 9
- **Description**: 
  - 实现管理员登录页面
  - 实现后台主界面
  - 集成JWT token管理
- **Acceptance Criteria Addressed**: FR-1
- **Test Requirements**:
  - `programmatic` TR-10.1: 管理员可以登录
  - `programmatic` TR-10.2: 登录后token正确存储
  - `human-judgement` TR-10.3: 登录界面和后台界面清晰易用
- **Notes**: 使用localStorage存储token

## [ ] Task 11: 实现配置管理页面
- **Priority**: P1
- **Depends On**: Task 4, Task 10
- **Description**: 
  - 实现配置显示页面
  - 实现配置编辑功能
- **Acceptance Criteria Addressed**: FR-3
- **Test Requirements**:
  - `programmatic` TR-11.1: 可以显示当前配置
  - `programmatic` TR-11.2: 可以修改并保存配置
- **Notes**: 表单验证确保输入格式正确

## [ ] Task 12: 实现用户导入页面
- **Priority**: P1
- **Depends On**: Task 5, Task 11
- **Description**: 
  - 实现文件上传组件
  - 显示导入结果
- **Acceptance Criteria Addressed**: FR-2
- **Test Requirements**:
  - `programmatic` TR-12.1: 可以选择并上传Excel文件
  - `programmatic` TR-12.2: 显示导入成功/失败信息
- **Notes**: 提供Excel模板下载

## [ ] Task 13: 实现点餐记录查看和导出页面
- **Priority**: P1
- **Depends On**: Task 6, Task 7, Task 12
- **Description**: 
  - 实现点餐记录列表显示
  - 实现导出功能
- **Acceptance Criteria Addressed**: FR-7, FR-8
- **Test Requirements**:
  - `programmatic` TR-13.1: 可以显示点餐记录列表
  - `programmatic` TR-13.2: 可以导出Excel文件
- **Notes**: 支持按日期筛选

## [ ] Task 14: 实现用户登录和界面
- **Priority**: P1
- **Depends On**: Task 3, Task 9
- **Description**: 
  - 实现用户登录页面（用户名登录）
  - 实现用户主界面
- **Acceptance Criteria Addressed**: FR-4
- **Test Requirements**:
  - `programmatic` TR-14.1: 用户可以通过用户名登录
  - `human-judgement` TR-14.2: 用户界面简洁清晰
- **Notes**: 简单的登录方式，无需密码

## [ ] Task 15: 实现用户点餐功能
- **Priority**: P1
- **Depends On**: Task 6, Task 14
- **Description**: 
  - 实现查看金额按钮
  - 实现点餐按钮
  - 显示当前时间和点餐状态
- **Acceptance Criteria Addressed**: FR-5, FR-6, FR-7
- **Test Requirements**:
  - `programmatic` TR-15.1: 可以查看用户金额
  - `programmatic` TR-15.2: 在允许时间内可以点餐
  - `programmatic` TR-15.3: 在非允许时间内提示无法点餐
  - `programmatic` TR-15.4: 显示是否已点餐
- **Notes**: 实时更新时间显示

## [ ] Task 16: 集成测试和优化
- **Priority**: P2
- **Depends On**: Task 13, Task 15
- **Description**: 
  - 进行整体功能测试
  - 修复发现的bug
  - 优化用户体验
- **Acceptance Criteria Addressed**: 所有AC
- **Test Requirements**:
  - `human-judgement` TR-16.1: 所有功能正常工作
  - `human-judgement` TR-16.2: 用户体验良好
  - `programmatic` TR-16.3: 无明显bug
- **Notes**: 进行端到端测试

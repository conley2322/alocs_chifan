# 前后端点餐系统 - Product Requirement Document

## Overview

- **Summary**: 一个用于员工点餐的前后端系统，包含管理员后台和用户点餐前端两部分。管理员可以导入用户信息、配置参数、导出点餐数据；用户可以在指定时间内完成点餐。
- **Purpose**: 简化员工点餐流程，实现自动化管理和数据统计。
- **Target Users**: 系统管理员、公司员工

## Goals

- 管理员可以批量导入用户信息（Excel格式）
- 管理员可以配置系统参数（金额规则、点餐时间等）
- 用户可以通过用户名登录系统
- 用户可以在指定时间内完成点餐
- 管理员可以导出点餐记录

## Non-Goals (Out of Scope)

- 在线支付功能
- 复杂的菜品管理系统
- 用户注册功能（仅管理员导入）
- 多语言支持

## Background & Context

- 从零开始的新项目，需要同时开发前端和后端
- 技术栈已明确：Node.js后端、Vue3前端、SQLite数据库
- 系统架构：前后端分离，通过API通信

## Functional Requirements

- **FR-1**: 管理员登录功能（JWT认证）
- **FR-2**: 管理员批量导入用户（Excel）
- **FR-3**: 管理员配置系统参数（金额规则、点餐时间、入职年限阈值）
- **FR-4**: 用户通过用户名登录
- **FR-5**: 用户查看自己的金额
- **FR-6**: 用户在指定时间内点餐
- **FR-7**: 管理员查看所有点餐记录
- **FR-8**: 管理员导出点餐记录（Excel格式）

## Non-Functional Requirements

- **NFR-1**: 系统响应时间 < 2秒
- **NFR-2**: 支持至少100个用户同时使用
- **NFR-3**: 数据持久化存储在SQLite数据库
- **NFR-4**: 前端界面简洁易用

## Constraints

- **Technical**: Node.js、Vue3（setup语法糖）、SQLite3、JWT、禁止使用TypeScript
- **Business**: 无特定预算和时间限制
- **Dependencies**: Excel导入/导出库、JWT库

## Assumptions

- 管理员账号预先创建在数据库中
- 用户信息通过Excel导入，格式固定
- 点餐时间按自然天计算

## Acceptance Criteria

### AC-1: 管理员登录

- **Given**: 系统已启动，管理员账号存在
- **When**: 管理员访问/admin并输入正确的账号密码
- **Then**: 成功登录并进入管理后台
- **Verification**: `programmatic`

### AC-2: 批量导入用户

- **Given**: 管理员已登录
- **When**: 上传符合格式的Excel文件
- **Then**: 用户数据成功导入数据库，根据入职时间自动计算金额
- **Verification**: `programmatic`

### AC-3: 配置系统参数

- **Given**: 管理员已登录
- **When**: 修改金额规则、点餐时间或入职年限阈值并保存
- **Then**: 配置保存成功并立即生效
- **Verification**: `programmatic`

### AC-4: 用户登录

- **Given**: 用户信息已导入
- **When**: 用户访问/user并输入正确的用户名
- **Then**: 成功登录并进入用户界面
- **Verification**: `programmatic`

### AC-5: 查看用户金额

- **Given**: 用户已登录
- **When**: 用户点击查看金额按钮
- **Then**: 显示用户对应的金额
- **Verification**: `programmatic`

### AC-6: 用户点餐

- **Given**: 用户已登录，当前时间在允许点餐的时间范围内
- **When**: 用户点击点餐按钮
- **Then**: 点餐记录保存成功
- **Verification**: `programmatic`

### AC-7: 点餐时间限制

- **Given**: 当前时间不在允许点餐的时间范围内
- **When**: 用户尝试点餐
- **Then**: 提示无法点餐
- **Verification**: `programmatic`

### AC-8: 导出点餐记录

- **Given**: 管理员已登录，有点餐记录存在
- **When**: 管理员点击导出按钮
- **Then**: 下载包含日期和姓名的Excel文件
- **Verification**: `programmatic`

## Open Questions

- 无


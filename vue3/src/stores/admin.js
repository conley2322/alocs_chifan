import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '../services/api'

function calculate_amount(hire_date, config) {
  if (!config || typeof config !== 'object') {
    return 0
  }
  
  const threshold = parseFloat(config.years_threshold)
  const under_amount = parseFloat(config.amount_under_years)
  const over_amount = parseFloat(config.amount_over_years)
  
  if (isNaN(threshold) || isNaN(under_amount) || isNaN(over_amount)) {
    return 0
  }
  
  if (!hire_date) {
    return under_amount
  }
  
  const hire = new Date(hire_date)
  const now = new Date()
  const years = (now - hire) / (365.25 * 24 * 60 * 60 * 1000)
  
  return years >= threshold ? over_amount : under_amount
}

export const use_admin_store = defineStore('admin', () => {
  const config = ref({})
  const companies = ref([])

  const users = ref([])
  const users_total = ref(0)
  const users_page = ref(1)
  const users_total_pages = ref(1)
  const users_page_size = ref(10)
  const orders = ref([])
  const orders_total = ref(0)
  const orders_page = ref(1)
  const orders_total_pages = ref(1)

  const loading = ref(false)
  const orders_loading = ref(false)
  const config_msg = ref('')
  const config_success = ref(false)

  const load_config = async () => {
    try {
      const data = await api.get_config()
      config.value = {
        ...data,
        years_threshold: parseFloat(data.years_threshold) || 0,
        amount_under_years: parseFloat(data.amount_under_years) || 0,
        amount_over_years: parseFloat(data.amount_over_years) || 0
      }
    } catch (err) {
      console.error(err)
    }
  }

  const save_config = async () => {
    config_msg.value = ''
    try {
      const config_to_save = {
        ...config.value,
        years_threshold: String(config.value.years_threshold),
        amount_under_years: String(config.value.amount_under_years),
        amount_over_years: String(config.value.amount_over_years)
      }
      const data = await api.update_config(config_to_save)
      if (data.message) {
        config_success.value = true
        config_msg.value = '配置保存成功'
      } else {
        config_success.value = false
        config_msg.value = data.error || '保存失败'
      }
    } catch (err) {
      config_success.value = false
      config_msg.value = '服务器错误'
    }
  }

  const load_users = async () => {
    loading.value = true
    try {
      const data = await api.get_users_paginated(users_page.value, users_page_size.value)
      users.value = data.users || []
      users_total.value = data.total || 0
      users_total_pages.value = data.total_pages || 1
    } catch (err) {
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  const add_user = async (name, hire_date, company) => {
    try {
      const data = await api.add_user(name, hire_date, company)
      if (data.message) {
        await load_users()
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch (err) {
      return { success: false, error: '服务器错误' }
    }
  }

  const update_user = async (id, name, hire_date, company) => {
    try {
      const data = await api.update_user(id, name, hire_date, company)
      if (data.message) {
        await load_users()
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch (err) {
      return { success: false, error: '服务器错误' }
    }
  }

  const delete_users = async (ids) => {
    try {
      const data = await api.delete_users(ids)
      if (data.message) {
        await load_users()
        return { success: true, deleted_count: data.deleted_count }
      }
      return { success: false, error: data.error }
    } catch (err) {
      return { success: false, error: '服务器错误' }
    }
  }

  const import_users = async (file, mode) => {
    try {
      const data = await api.import_users(file, mode)
      await load_users()
      return data
    } catch (err) {
      return { success_count: 0, error_count: 1 }
    }
  }

  const load_orders = async (date, user_id) => {
    orders_loading.value = true
    try {
      const params = {
        page: orders_page.value,
        page_size: 100,
        ...(date && { date }),
        ...(user_id && { user_id })
      }
      const data = await api.get_orders(params)
      orders.value = data.orders || []
      orders_total.value = data.total || 0
      orders_total_pages.value = data.total_pages || 1
    } catch (err) {
      console.error(err)
    } finally {
      orders_loading.value = false
    }
  }

  const export_orders_data = async (date) => {
    await api.export_orders(date)
  }

  const load_companies = async () => {
    try {
      const data = await api.get_companies()
      companies.value = data || []
    } catch (err) {
      console.error(err)
    }
  }

  const add_company_to_store = async (name) => {
    try {
      const data = await api.add_company(name)
      if (data.message) {
        companies.value = data.companies || companies.value
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch (err) {
      return { success: false, error: '服务器错误' }
    }
  }

  const delete_company_from_store = async (id) => {
    try {
      const data = await api.delete_company(id)
      if (data.message) {
        companies.value = data.companies || companies.value
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch (err) {
      return { success: false, error: '服务器错误' }
    }
  }

  const download_template = () => {
    api.download_template()
  }

  return {
    config,
    companies,
    users,
    users_total,
    users_page,
    users_total_pages,
    users_page_size,
    orders,
    orders_total,
    orders_page,
    orders_total_pages,
    loading,
    orders_loading,
    config_msg,
    config_success,
    load_config,
    save_config,
    load_users,
    add_user,
    update_user,
    delete_users,
    import_users,
    load_orders,
    export_orders: export_orders_data,
    load_companies,
    add_company: add_company_to_store,
    delete_company: delete_company_from_store,
    download_template,
    calculate_amount
  }
})

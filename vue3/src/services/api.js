const API_BASE = '/api'

const get_token = () => localStorage.getItem('admin_token')

export async function admin_login(username, password) {
  const response = await fetch(`${API_BASE}/auth/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  return response.json()
}

export async function user_login(name, browser_fingerprint, ip_address, bind_device, bind_type, password, use_password_login) {
  const response = await fetch(`${API_BASE}/auth/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, browser_fingerprint, ip_address, bind_device, bind_type, password, use_password_login })
  })
  return response.json()
}

export async function change_password(user_id, old_password, new_password) {
  const response = await fetch(`${API_BASE}/users/change_password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id, old_password, new_password })
  })
  return response.json()
}

export async function unbind_device(user_id) {
  const response = await fetch(`${API_BASE}/users/unbind_device`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id })
  })
  return response.json()
}

export async function get_login_logs(params = {}) {
  const query = new URLSearchParams(params).toString()
  const response = await fetch(`${API_BASE}/login_logs?${query}`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function update_user_binding(user_id, browser_fingerprint, ip_address, bind_device, bind_type) {
  const response = await fetch(`${API_BASE}/users/update_binding`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ user_id, browser_fingerprint, ip_address, bind_device, bind_type })
  })
  return response.json()
}

export async function user_bind_device(user_id, browser_fingerprint, ip_address, bind_type) {
  const response = await fetch(`${API_BASE}/users/user_bind_device`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user_id, browser_fingerprint, ip_address, bind_type })
  })
  return response.json()
}

export async function get_user_info(user_id) {
  const response = await fetch(`${API_BASE}/auth/user/info?user_id=${user_id}`)
  return response.json()
}

export async function get_client_ip() {
  const response = await fetch(`${API_BASE}/auth/client_ip`)
  return response.json()
}

export async function get_config() {
  const response = await fetch(`${API_BASE}/config`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function update_config(data) {
  const response = await fetch(`${API_BASE}/config/update`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify(data)
  })
  return response.json()
}

export async function get_all_users() {
  const response = await fetch(`${API_BASE}/users`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function get_users_paginated(page, page_size) {
  const params = new URLSearchParams({ page, page_size })
  const response = await fetch(`${API_BASE}/users?${params.toString()}`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function add_user(name, hire_date, company) {
  const response = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ name, hire_date, company })
  })
  return response.json()
}

export async function update_user(id, name, hire_date, company) {
  const response = await fetch(`${API_BASE}/users/update`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ id, name, hire_date, company })
  })
  return response.json()
}

export async function update_user_login_status(user_id, can_login, login_remark) {
  const response = await fetch(`${API_BASE}/users/update_login_status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ user_id, can_login, login_remark })
  })
  return response.json()
}

export async function delete_users(ids) {
  const response = await fetch(`${API_BASE}/users/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ ids })
  })
  return response.json()
}

export async function import_users(file, mode) {
  const form_data = new FormData()
  form_data.append('file', file)
  form_data.append('mode', mode)
  const response = await fetch(`${API_BASE}/users/import`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${get_token()}` },
    body: form_data
  })
  return response.json()
}

export function download_template() {
  window.open(`${API_BASE}/users/template`, '_blank')
}

export async function get_orders(params = {}) {
  const query = new URLSearchParams(params).toString()
  const response = await fetch(`${API_BASE}/orders?${query}`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function create_order(user_id) {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id })
  })
  return response.json()
}

export async function get_order_status(user_id) {
  const response = await fetch(`${API_BASE}/orders/status?user_id=${user_id}`)
  return response.json()
}

export async function get_user_orders(user_id) {
  const response = await fetch(`${API_BASE}/orders/user?user_id=${user_id}`)
  return response.json()
}

export async function export_orders(date) {
  let url = `${API_BASE}/orders/export`
  if (date) url += `?date=${date}`
  const response = await fetch(url, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  
  if (!response.ok) {
    if (response.status === 404) {
      const data = await response.json()
      throw new Error(data.error || '没有找到对应日期的点餐记录')
    }
    throw new Error('导出失败，请稍后重试')
  }
  
  const blob = await response.blob()
  const download_url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = download_url
  a.download = `点餐记录_${date || '全部'}_${new Date().toISOString().split('T')[0]}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(download_url)
}

export async function export_orders_by_user(start_date, end_date) {
  let url = `${API_BASE}/orders/export_by_user?`
  if (start_date && end_date) {
    url += `start_date=${start_date}&end_date=${end_date}`
  } else if (start_date) {
    url += `date=${start_date}`
  }
  const response = await fetch(url, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  
  if (!response.ok) {
    if (response.status === 404) {
      const data = await response.json()
      throw new Error(data.error || '没有找到对应日期的点餐记录')
    }
    throw new Error('导出失败，请稍后重试')
  }
  
  const blob = await response.blob()
  const download_url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = download_url
  a.download = `点餐记录_按用户_${start_date || '全部'}_${new Date().toISOString().split('T')[0]}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(download_url)
}

export async function admin_create_order(user_id, order_dates, remark) {
  const response = await fetch(`${API_BASE}/orders/admin_create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ user_id, order_dates, remark })
  })
  return response.json()
}

export async function getAllUsers() {
  const response = await fetch(`${API_BASE}/users`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function get_companies() {
  const response = await fetch(`${API_BASE}/companies`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

export async function add_company(name) {
  const response = await fetch(`${API_BASE}/companies`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ name })
  })
  return response.json()
}

export async function delete_company(id) {
  const response = await fetch(`${API_BASE}/companies/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${get_token()}`
    },
    body: JSON.stringify({ id })
  })
  return response.json()
}

export async function get_company_analysis(date) {
  const query = date ? `?date=${date}` : ''
  const response = await fetch(`${API_BASE}/analysis/company_analysis${query}`, {
    headers: { 'Authorization': `Bearer ${get_token()}` }
  })
  return response.json()
}

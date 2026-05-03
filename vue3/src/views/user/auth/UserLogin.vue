<template>
  <div class="login_container">
    <div class="login_box">
      <div class="logo_container">
        <img src="../logo.jpg" alt="Logo" class="logo" />
      </div>
      <h2>用户登录</h2>
      <form @submit.prevent="handle_login">
        <div class="form_group">
          <label>请输入您的姓名</label>
          <input v-model="name" type="text" required />
        </div>
        <div class="form_group">
          <label class="checkbox_label">
            <input type="checkbox" v-model="use_password_login" />
            <span>使用密码登录</span>
          </label>
        </div>
        <div v-if="use_password_login" class="form_group">
          <label>请输入密码</label>
          <input v-model="password" type="text" :required="use_password_login" />
        </div>
        <button type="submit" class="submit_btn">登录</button>
        <div v-if="login_remark" class="login_remark_box">
          <div class="login_remark_title">提示信息</div>
          <div class="login_remark_content">{{ login_remark }}</div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { user_login, get_client_ip } from '../../../services/api'

const router = useRouter()
const name = ref('')
const password = ref('')
const use_password_login = ref(false)
const browser_fingerprint = ref('')
const ip_address = ref('')

function generate_browser_fingerprint() {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'top'
  ctx.font = '14px Arial'
  ctx.fillText('Hello, world!', 2, 2)
  const canvas_data = canvas.toDataURL()
  
  const data = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    new Date().getTimezoneOffset(),
    !!window.sessionStorage,
    !!window.localStorage,
    canvas_data
  ].join('|')
  
  let hash = 0
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

async function get_ip_address_from_server() {
  try {
    const data = await get_client_ip()
    return data.ip || ''
  } catch (err) {
    console.warn('获取IP地址失败:', err)
    return ''
  }
}

const login_remark = ref('')

const handle_login = async () => {
  try {
    login_remark.value = ''
    const data = await user_login(
      name.value,
      browser_fingerprint.value,
      ip_address.value,
      false,
      '',
      password.value,
      use_password_login.value
    )
    if (data.user_id) {
      localStorage.setItem('user_id', data.user_id)
      router.push('/user/dashboard')
    } else {
      if (data.login_remark) {
        login_remark.value = data.login_remark
      }
      ElMessage.error(data.error || '登录失败')
    }
  } catch (err) {
    ElMessage.error('服务器错误，请稍后再试')
  }
}

onMounted(() => {
  browser_fingerprint.value = generate_browser_fingerprint()
  get_ip_address_from_server().then(ip => {
    ip_address.value = ip
  })
})
</script>

<style scoped>
.login_container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
}

.login_box {
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.logo_container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.logo {
  height: 60px;
  width: auto;
}

.login_box h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.form_group {
  margin-bottom: 20px;
}

.form_group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
}

.form_group input[type="text"],
.form_group input[type="password"] {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.checkbox_label,
.radio_label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox_label input[type="checkbox"],
.radio_label input[type="radio"] {
  width: auto;
  margin: 0;
  cursor: pointer;
}

.checkbox_label span,
.radio_label span {
  font-size: 14px;
  color: #666;
}

.radio_group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-left: 5px;
}

.submit_btn {
  width: 100%;
  padding: 12px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
}

.submit_btn:hover {
  background-color: #85ce61;
}

.error_msg {
  color: #f56c6c;
  text-align: center;
  margin-top: 15px;
}

.login_remark_box {
  margin-top: 20px;
  padding: 15px;
  background-color: #fdf6ec;
  border: 1px solid #f5dab1;
  border-radius: 4px;
}

.login_remark_title {
  font-size: 14px;
  font-weight: 600;
  color: #e6a23c;
  margin-bottom: 8px;
}

.login_remark_content {
  font-size: 14px;
  color: #8c6b3f;
  line-height: 1.6;
  word-break: break-all;
}
</style>

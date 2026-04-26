<template>
  <div class="login_container">
    <div class="login_box">
      <h2>管理员登录</h2>
      <form @submit.prevent="handle_login">
        <div class="form_group">
          <label>用户名</label>
          <input v-model="username" type="text" required />
        </div>
        <div class="form_group">
          <label>密码</label>
          <input v-model="password" type="password" required />
        </div>
        <button type="submit" class="submit_btn">登录</button>
        <p v-if="error_msg" class="error_msg">{{ error_msg }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const password = ref('')
const error_msg = ref('')

const handle_login = async () => {
  error_msg.value = ''
  try {
    const response = await fetch('/api/auth/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })

    const data = await response.json()
    if (response.ok) {
      localStorage.setItem('admin_token', data.token)
      localStorage.setItem('admin_username', data.username)
      router.push('/admin/dashboard')
    } else {
      error_msg.value = data.error || '登录失败'
    }
  } catch (err) {
    error_msg.value = '服务器错误，请稍后再试'
  }
}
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

.form_group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.submit_btn {
  width: 100%;
  padding: 12px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
}

.submit_btn:hover {
  background-color: #66b1ff;
}

.error_msg {
  color: #f56c6c;
  text-align: center;
  margin-top: 15px;
}
</style>

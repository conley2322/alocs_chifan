<template>
  <div class="user_settings">
    <div class="settings_header">
      <el-button type="primary" @click="handle_back" class="back_btn">
        &lt; 返回
      </el-button>
      <h2>用户设置</h2>
    </div>

    <el-card class="settings_card">
      <template #header>
        <div class="card_header">
          <span>修改密码</span>
        </div>
      </template>
      <el-alert
        title="提示：第一次注册初始密码就是账号"
        type="info"
        show-icon
        :closable="false"
        class="info_alert"
      />
      <el-form :model="password_form" label-width="100px">
        <el-form-item label="原密码">
          <el-input v-model="password_form.old_password" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="password_form.new_password" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="password_form.confirm_password" type="password" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handle_change_password" :loading="changing_password">
            修改密码
          </el-button>
        </el-form-item>
      </el-form>
      <el-alert
        v-if="password_msg"
        :title="password_msg"
        :type="password_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="form_alert"
      />
    </el-card>

    <el-card class="settings_card">
      <template #header>
        <div class="card_header">
          <span>设备绑定</span>
        </div>
      </template>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else>
        <div v-if="user_info.bind_device" class="bind_status">
          <el-tag type="success">已绑定</el-tag>
          <div class="bind_info">
            <p>绑定方式：{{ get_bind_type_text(user_info.bind_type) }}</p>
            <p v-if="user_info.bind_type === 'ip'">
              绑定IP：{{ user_info.ip_address }}
              <span v-if="user_info.ip_address !== ip_address" class="different">
                <br />当前IP：{{ ip_address }}
              </span>
            </p>
            <p v-if="user_info.bind_type === 'fingerprint'">
              浏览器指纹：{{ user_info.browser_fingerprint }}
              <span v-if="user_info.browser_fingerprint !== browser_fingerprint" class="different">
                <br />当前浏览器指纹：{{ browser_fingerprint }}
              </span>
            </p>
          </div>
          <el-button type="warning" @click="handle_unbind_device" :loading="unbinding_device">
            解除设备绑定
          </el-button>
        </div>
        <div v-else class="bind_status">
          <el-tag type="info">未绑定</el-tag>
          <div class="bind_options">
            <p v-if="new_bind_type === 'ip'">绑定IP地址后，只能在此电脑上登录</p>
            <p v-else>绑定浏览器指纹后，只能使用当前浏览器登录</p>
            <div class="bind_type_options">
              <el-radio-group v-model="new_bind_type">
                <el-radio value="ip">绑定IP地址</el-radio>
                <el-radio value="fingerprint">绑定浏览器指纹</el-radio>
              </el-radio-group>
            </div>
            <el-button type="primary" @click="handle_bind_device" :loading="binding_device">
              绑定当前设备
            </el-button>
          </div>
        </div>
      </div>
      <el-alert
        v-if="unbind_msg"
        :title="unbind_msg"
        :type="unbind_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="form_alert"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { change_password, unbind_device, get_user_info, user_bind_device, get_client_ip } from '../../../services/api'

const router = useRouter()
const user_id = localStorage.getItem('user_id')
const loading = ref(true)
const user_info = ref({})
const browser_fingerprint = ref('')
const ip_address = ref('')
const new_bind_type = ref('fingerprint')
const binding_device = ref(false)

const password_form = ref({
  old_password: '',
  new_password: '',
  confirm_password: ''
})
const changing_password = ref(false)
const password_msg = ref('')
const password_success = ref(false)

const unbinding_device = ref(false)
const unbind_msg = ref('')
const unbind_success = ref(false)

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

function get_bind_type_text(type) {
  if (type === 'ip') {
    return 'IP地址'
  } else if (type === 'fingerprint') {
    return '浏览器指纹'
  }
  return '设备'
}

const handle_back = () => {
  router.push('/user/dashboard')
}

const load_user_info = async () => {
  loading.value = true
  try {
    const data = await get_user_info(user_id)
    user_info.value = data
  } catch (err) {
    ElMessage.error('获取用户信息失败')
  } finally {
    loading.value = false
  }
}

const handle_change_password = async () => {
  if (!password_form.value.old_password || !password_form.value.new_password || !password_form.value.confirm_password) {
    ElMessage.error('请填写完整的密码信息')
    return
  }

  if (password_form.value.new_password !== password_form.value.confirm_password) {
    ElMessage.error('两次输入的新密码不一致')
    return
  }

  if (password_form.value.new_password.length < 4) {
    ElMessage.error('新密码长度至少为4位')
    return
  }

  changing_password.value = true
  password_msg.value = ''
  try {
    const result = await change_password(user_id, password_form.value.old_password, password_form.value.new_password)
    if (result.message) {
      password_success.value = true
      password_msg.value = result.message
      password_form.value = {
        old_password: '',
        new_password: '',
        confirm_password: ''
      }
    } else {
      password_success.value = false
      password_msg.value = result.error || '修改密码失败'
    }
  } catch (err) {
    password_success.value = false
    password_msg.value = '服务器错误'
  } finally {
    changing_password.value = false
  }
}

const handle_unbind_device = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要解除设备绑定吗？解除后您可以在任意设备登录。',
      '确认解绑',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    unbinding_device.value = true
    unbind_msg.value = ''
    try {
      const result = await unbind_device(user_id)
      if (result.message) {
        unbind_success.value = true
        unbind_msg.value = result.message
        await load_user_info()
      } else {
        unbind_success.value = false
        unbind_msg.value = result.error || '解绑失败'
      }
    } catch (err) {
      unbind_success.value = false
      unbind_msg.value = '服务器错误'
    } finally {
      unbinding_device.value = false
    }
  } catch {
  }
}

const handle_bind_device = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要绑定当前${new_bind_type.value === 'ip' ? 'IP地址' : '浏览器'}吗？绑定后只能在此设备登录。`,
      '确认绑定',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    binding_device.value = true
    try {
      const result = await user_bind_device(user_id, browser_fingerprint.value, ip_address.value, new_bind_type.value)
      if (result.message) {
        ElMessage.success('绑定成功')
        await load_user_info()
      } else {
        ElMessage.error(result.error || '绑定失败')
      }
    } catch (err) {
      ElMessage.error('服务器错误')
    } finally {
      binding_device.value = false
    }
  } catch {
  }
}

onMounted(async () => {
  browser_fingerprint.value = generate_browser_fingerprint()
  await load_user_info()
  get_ip_address_from_server().then(ip => {
    ip_address.value = ip
  })
})
</script>

<style scoped>
.user_settings {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.settings_header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.settings_header h2 {
  margin: 0;
  color: #333;
}

.back_btn {
  padding: 8px 16px;
}

.settings_card {
  margin-bottom: 20px;
}

.card_header {
  font-weight: 500;
  color: #333;
}

.info_alert {
  margin-bottom: 20px;
}

.form_alert {
  margin-top: 15px;
}

.loading {
  text-align: center;
  padding: 20px;
  color: #666;
}

.bind_status {
  text-align: center;
  padding: 20px 0;
}

.bind_info {
  margin: 15px 0;
  color: #666;
}

.bind_info p {
  margin: 5px 0;
}

.bind_options {
  margin-top: 15px;
}

.bind_options p {
  color: #666;
  margin-bottom: 15px;
}

.bind_type_options {
  margin-bottom: 20px;
}

.different {
  color: #f56c6c;
  font-weight: 500;
}
</style>

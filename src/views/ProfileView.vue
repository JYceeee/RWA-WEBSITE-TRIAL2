<template>
  <section class="profile-page">
    <!-- 顶部：面包屑 & 操作按钮 -->
    <header class="topbar container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <button class="crumb-back" @click="$emit('navigate', 'home')" aria-label="Back to Home">
          <!-- back / home icon -->
          <svg viewBox="0 0 24 24" class="i"><path d="M10 19a1 1 0 0 1-.7-.3l-7-7a1 1 0 0 1 0-1.4l7-7a1 1 0 1 1 1.4 1.4L4.41 11H21a1 1 0 1 1 0 2H4.41l6.3 6.3A1 1 0 0 1 10 19z"/></svg>
        </button>
        <span class="sep">/</span>
        <span class="crumb-current">Profile</span>
      </nav>

      <div class="actions">
        <button class="btn light small" type="button" @click="onCancel">Cancel</button>
        <button class="btn orange small" type="button" @click="onSave">Save</button>
      </div>
    </header>

    <!-- 标题块 -->
    <div class="container head">
      <div class="avatar">
        <span class="avatar-initial">O</span>
      </div>
      <div>
        <h1 class="title">Olivia Rhye</h1>
        <p class="subtitle">@olivia</p>
      </div>
    </div>

    <!-- 表单 -->
    <form class="container form" @submit.prevent="onSave">
      <!-- KYC -->
      <div class="field">
        <label class="label">KYC verification <span class="req">*</span></label>
        <div class="kyc-banner" role="alert">
          <span class="icon">
            <svg viewBox="0 0 24 24" class="i">
              <path d="M12 2 2 7l10 5 10-5-10-5Zm0 7L2 4v13l10 5 10-5V4L12 9Zm0 9.5-7-3.5V9l7 3.5V20.5Z"/>
            </svg>
          </span>
          <span>Verify now</span>
          <button class="link" type="button" @click="verifyKYC">Start</button>
        </div>
        <hr class="divider"/>
      </div>

      <!-- Security / 2FA -->
      <div class="field">
        <label class="label">Security <span class="req">*</span></label>
        <div class="input with-icon">
          <span class="icon">
            <svg viewBox="0 0 24 24" class="i">
              <path d="M12 2a6 6 0 0 0-6 6v2H5a1 1 0 0 0-1 1v8a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-8a1 1 0 0 0-1-1h-1V8a6 6 0 0 0-6-6Zm-4 8V8a4 4 0 1 1 8 0v2H8Zm4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"/>
            </svg>
          </span>
          <select v-model="form.twoFA" aria-label="Two Factor Authentication">
            <option value="off">Two Factor Authentication (2FA) — Off</option>
            <option value="sms">2FA via SMS</option>
            <option value="app">2FA via Authenticator App</option>
            <option value="email">2FA via E-mail</option>
          </select>
        </div>
      </div>

      <!-- Email -->
      <div class="field">
        <label class="label">E-mail Address</label>
        <input
          class="input"
          type="email"
          placeholder="name@example.com"
          v-model.trim="form.email"
        />
      </div>

      <!-- Wallet Management -->
      <div class="field">
        <label class="label">Wallet Management</label>
        <div class="input with-icon">
          <span class="icon">
            <svg viewBox="0 0 24 24" class="i">
              <path d="M3 7a3 3 0 0 1 3-3h12a1 1 0 1 1 0 2H6a1 1 0 0 0-1 1v1h13a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7Zm18 6h-4a2 2 0 1 0 0 4h4v-4Z"/>
            </svg>
          </span>
          <select v-model="form.walletAction">
            <option value="" disabled>Choose…</option>
            <option value="link">Link new wallet</option>
            <option value="set-primary">Set primary wallet</option>
            <option value="revoke">Revoke a wallet</option>
          </select>
        </div>
      </div>

      <!-- 底部按钮（移动端备份） -->
      <div class="actions bottom">
        <button class="btn light" type="button" @click="onCancel">Cancel</button>
        <button class="btn orange" type="submit">Save</button>
      </div>
    </form>
  </section>
</template>

<script>
export default {
  name: 'ProfileView',
  emits: ['navigate','notify'],
  data(){
    return {
      form: {
        kyc: false,
        twoFA: 'off',
        email: '',
        walletAction: ''
      }
    }
  },
  methods:{
    verifyKYC(){
      // 这里接入你真实的 KYC 流程
      this.form.kyc = true
      this.$emit('notify','KYC flow started (demo)')
    },
    onCancel(){
      this.$emit('navigate','home')
    },
    onSave(){
      // 简单校验示例
      if (!this.form.kyc) return this.$emit('notify','Please complete KYC first.')
      if (this.form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email))
        return this.$emit('notify','Please enter a valid email.')
      // 在此提交到 API
      this.$emit('notify','Profile saved (demo)')
    }
  }
}
</script>

<style scoped>
/* 布局与容器 */
.container { max-width: 920px; margin: 0 auto; }
.profile-page { padding-bottom: 64px; }

/* 顶部 */
.topbar {
  display:flex; align-items:center; justify-content:space-between;
  gap:16px; padding:24px 16px;
}
.breadcrumb { display:flex; align-items:center; gap:10px; color:#64748b; }
.crumb-back { border:0; background:transparent; cursor:pointer; color:#64748b; }
.sep{ opacity:.6; }
.crumb-current{ color:#0f172a; font-weight:600; }

.actions { display:flex; gap:12px; }
.actions.bottom { margin-top: 16px; }

/* 标题块 */
.head { display:flex; align-items:center; gap:16px; padding:0 16px 8px; }
.avatar{ width:44px; height:44px; border-radius:999px; background:#eef2f7; display:grid; place-items:center;}
.avatar-initial{ font-weight:700; color:#475569; }
.title{ font-size:24px; line-height:1.2; margin:0; color:#0f172a; }
.subtitle{ margin:2px 0 0; color:#94a3b8; }

/* 表单 */
.form{ margin-top:24px; padding:0 16px; }
.field{ margin:18px 0; }
.label{ display:block; font-size:12px; color:#64748b; margin-bottom:8px; }
.req{ color:#f97316; }

.input{
  width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px;
  padding:0 12px; outline:none; background:#fff; color:#0f172a;
}
.input:focus{ border-color:#cbd5e1; box-shadow:0 0 0 3px rgba(99,102,241,.08); }

.input.with-icon{ display:flex; align-items:center; gap:8px; padding:0 8px; }
.input.with-icon select{ border:0; outline:none; width:100%; height:38px; background:transparent; color:#0f172a; }
.input.with-icon .icon{ width:28px; height:28px; border-radius:10px; background:#fff; display:grid; place-items:center;
  box-shadow:0 2px 6px rgba(15,23,42,.06), inset 0 0 0 1px #e2e8f0;
}
.i{ width:18px; height:18px; fill:currentColor; color:#0f172a; }

.kyc-banner{
  display:flex; align-items:center; gap:10px;
  height:40px; border-radius:8px; padding:0 12px;
  background:#fdebdc; color:#a45117; /* 淡橙背景 */
  border:1px solid #f6d3bb;
}
.kyc-banner .icon{ width:28px; height:28px; border-radius:10px; background:#fff; display:grid; place-items:center;
  box-shadow:0 2px 6px rgba(15,23,42,.06), inset 0 0 0 1px #f6d3bb;
}
.link{ margin-left:auto; color:#a45117; background:transparent; border:0; cursor:pointer; text-decoration:underline; }

.divider{ border:none; border-top:1px solid #eef2f7; margin:14px 0 0; }

/* 按钮体系（与你 Header 的风格一致） */
.btn{
  border:1px solid transparent; border-radius:10px; padding:8px 14px; cursor:pointer;
  font-weight:600; line-height:1; transition:.15s ease-in-out; display:inline-flex; align-items:center; gap:8px;
}
.btn.small{ padding:8px 12px; border-radius:12px; }
.btn.orange{ background:#ea7a2e; color:#fff; }
.btn.orange:hover{ filter:brightness(.96); }
.btn.light{ background:#f1f5f9; color:#0f172a; border-color:#e2e8f0; }
.btn.light:hover{ background:#e9eef5; }
</style>

<template>
  <div class="mm-page">
    <!-- 顶部：账号与连接状态 -->
    <header class="mm-topbar">
      <div class="mm-account">
        <div class="mm-avatar"></div>
        <div class="mm-account-meta">
          <div class="mm-account-title">Account</div>
          <div class="mm-account-line">
            <span class="mm-addr" :title="fullAddress">{{ fullAddress }}</span>
            <button v-if="connected" class="mm-btn mm-outline mm-copy" @click="onCopy">Copy</button>
          </div>
          <div v-if="connected" class="mm-status" style="margin-top:6px;">
            <span class="mm-dot"></span>
            <span class="mm-status-text">Connected</span>
          </div>
          <button v-else class="mm-btn mm-outline" style="margin-top:6px;" @click="connect">Connect MetaMask</button>
        </div>
      </div>
      <div v-if="connected">
        <button class="mm-btn mm-outline" @click="disconnect">Disconnect</button>
      </div>
    </header>

    <!-- 资产标题区 -->
    <section v-if="connected" class="mm-hero">
      <div class="mm-balance">{{ bigAudDisplay }}</div>
      <div class="mm-subline">
        <span>+A$0 (+0.00%)</span>
        <a href="#" @click.prevent class="mm-link">Portfolio ↗</a>
      </div>
    </section>

    <!-- 操作按钮：一行五个 -->
    <section v-if="connected" class="mm-actions">
      <button class="mm-action" @click="$router.push('/buy-sell')">
        <span class="mm-action-icon">⇄</span>
        <span class="mm-action-text">Buy &amp; Sell</span>
      </button>
      <button class="mm-action" @click="$router.push('/swap')">
        <span class="mm-action-icon">⟲</span>
        <span class="mm-action-text">Swap</span>
      </button>
      <button class="mm-action" @click="$router.push('/bridge')">
        <span class="mm-action-icon">⛓</span>
        <span class="mm-action-text">Bridge</span>
      </button>
      <button class="mm-action" @click="$router.push('/send')">
        <span class="mm-action-icon">↑</span>
        <span class="mm-action-text">Send</span>
      </button>
      <button class="mm-action" @click="$router.push('/receive')">
        <span class="mm-action-icon">↓</span>
        <span class="mm-action-text">Receive</span>
      </button>
    </section>

    <!-- 自定义代币输入 -->
    <section v-if="connected" class="mm-custom">
      <form class="mm-custom-form" @submit.prevent="addToken">
        <span class="mm-net-left">Insert your contract address here:</span>
        <input v-model="customAddress" class="mm-input" placeholder="Paste ERC20 contract address" />
        <input v-model="customLabel" class="mm-input" placeholder="Label (optional)" />
        <button class="mm-btn mm-outline" type="submit" :disabled="!customAddress">Add Token</button>
        <button class="mm-btn mm-outline" type="button" @click="refreshTokens">Refresh</button>
      </form>
    </section>

    <!-- 信息条：网络 / 原生余额 -->
    <section v-if="connected" class="mm-info">
      <div class="mm-card">
        <div class="mm-card-label">Current Network</div>
        <div class="mm-card-title">{{ networkLabel }}</div>
        <div class="mm-card-sub">Chain ID: {{ chainId }}</div>
      </div>
      <div class="mm-card">
        <div class="mm-card-label">Native Balance</div>
        <div class="mm-card-title">{{ nativeBalanceDisplay }} {{ nativeSymbol }}</div>
        <div class="mm-card-sub">≈ {{ nativeToAudDisplay || 0 }} AUD</div>
      </div>
    </section>

    <!-- Tabs -->
    <nav v-if="connected" class="mm-tabs">
      <button
        class="mm-tab"
        :class="{ 'is-active': activeTab==='tokens' }"
        @click="activeTab='tokens'"
      >Tokens</button>
      <button
        class="mm-tab"
        :class="{ 'is-active': activeTab==='nfts' }"
        @click="activeTab='nfts'"
      >NFTs</button>
      <button
        class="mm-tab"
        :class="{ 'is-active': activeTab==='activity' }"
        @click="activeTab='activity'"
      >Activity</button>
    </nav>

    <!-- 网络栏 -->
    <div v-if="connected" class="mm-networkbar">
      <div class="mm-net-left">
        <!-- <img 
        src="/icons/Ethereum-Mainnet-icon1.png" 
        alt="Ethereum Mainnet" 
        class="mm-net-icon"
        /> -->
        Ethereum Mainnet</div>
      <div class="mm-net-right" style="position:relative;">
        <button class="mm-btn mm-outline" @click="toggleSortMenu" style="height:28px;padding:2px 10px;">Sort</button>
        <div v-if="sortOpen" class="mm-sort-menu">
          <button class="mm-sort-item" :class="{active: sortOrder==='desc'}" @click="setSort('desc')">按余额 降序</button>
          <button class="mm-sort-item" :class="{active: sortOrder==='asc'}" @click="setSort('asc')">按余额 升序</button>
        </div>
      </div>
    </div>

    <!-- Tokens 列表 -->
    <section v-if="connected && activeTab==='tokens'" class="mm-tokenlist">
      <!-- ETH 行 -->
      <!-- <div class="mm-token">
        <div class="mm-token-left">
          <div class="mm-token-icon mm-eth"></div>
          <div>
            <div class="mm-token-title">
              Ethereum <span class="mm-dim">• Stake</span>
            </div>
            <div class="mm-rise">+2.48%</div> 这里需要抓取实际价格变化 -->
          <!-- </div>
        </div>
        <div class="mm-token-right">
          <div class="mm-token-amount">A${{ nativeToAudDisplay || 0 }}</div>
          <div class="mm-token-sub">{{ nativeBalanceDisplay }} {{ nativeSymbol }}</div>
        </div>
      </div> --> 

      <!-- 其余代币 -->
      <div
        v-for="t in sortedTokens"
        :key="t.address"
        class="mm-token"
        @click="$router.push({ name: 'tokenDetail', params: { address: t.address } })"
      >
        <div class="mm-token-left">
          <div class="mm-token-icon">{{ (t.symbol || 'T').slice(0,1) }}</div>
          <div>
            <div class="mm-token-title">{{ t.symbol || 'Token' }}</div>
            <div class="mm-token-sub">{{ t.name }}</div>
          </div>
        </div>
        <div class="mm-token-right">
          <div class="mm-token-amount">{{ t.displayBalance }}</div>
          <div class="mm-token-sub">{{ t.symbol }}</div>
        </div>
      </div>

      <div class="mm-token-footer">
        <button class="mm-btn mm-outline" @click="refreshTokens" :disabled="loadingTokens">
          {{ loadingTokens ? 'Refreshing…' : 'Refresh' }}
        </button>
        <!-- <div class="mm-tip">
          Tip: 在 <code>TOKENS_BY_CHAIN</code> 配置 <b>PWL-P / PWL-I</b> 的合约地址即可显示余额。
        </div> -->
      </div>
    </section>

    <!-- 提示/错误 -->
    <p v-if="warning" class="mm-warn">{{ warning }}</p>
    <p v-if="error" class="mm-error">{{ error }}</p>
  </div>
  <transition name="fade">
    <div v-if="copied" class="mm-toast">Copied</div>
  </transition>
</template>

<script setup>
import { onMounted, onBeforeUnmount, reactive, ref, computed } from 'vue'
import { ethers } from 'ethers'
import { useWallet } from '/src/composables/useWallet'

const {
  connected, address, fullAddress,
  chainId, networkLabel, nativeSymbol,
  nativeBalanceDisplay, nativeToAudDisplay, bigAudDisplay,
  tokens, warning, error, loadingTokens,
  activeTab, connect, disconnect, refreshTokens, copyAddress,
  addCustomToken
} = useWallet()


/** 白名单：把 PWL-P 主网地址填进来 */
const TOKENS_BY_CHAIN = {
  1: [
    { address: '0xYOUR_PWLP_MAINNET', label: 'PWL-P' }, // ← 填主网 PWL-P 地址
    { address: '0xYOUR_PWLI_MAINNET', label: 'PWL-I' }, // ← 填主网 PWL-I 地址
  ],
  11155111: [
    { address: '0xYOUR_PWLP_SEPOLIA', label: 'PWL-P' },
    { address: '0xYOUR_PWLI_SEPOLIA', label: 'PWL-I' },
  ],
}

const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
]

let provider = null
let signer = null
let blockListenerAttached = false
let blockHandler = null

// toast: 复制成功提示
const copied = ref(false)
function onCopy(){
  try { copyAddress() } finally {
    copied.value = true
    setTimeout(() => { copied.value = false }, 3000)
  }
}

async function refreshAll() {
  if (!connected.value) return
  await refreshNetwork()
  await refreshNative()
  await refreshTokens()
}
async function refreshNetwork() {
  const net = await provider.getNetwork()
  chainId.value = Number(net.chainId)
  networkLabel.value = net.name && net.name !== 'unknown' ? cap(net.name) : `Chain ${chainId.value}`
  nativeSymbol.value =
    chainId.value === 1 ? 'ETH' :
    chainId.value === 137 ? 'MATIC' :
    chainId.value === 42161 ? 'ETH' :
    chainId.value === 10 ? 'ETH' : 'ETH'
  fetchAudPriceSafely()
}
async function refreshNative() { nativeBalance.value = await provider.getBalance(address.value) }

function attachEventListeners() {
  if (!window.ethereum) return
  window.ethereum.on('accountsChanged', handleAccountsChanged)
  window.ethereum.on('chainChanged', handleChainChanged)
  if (provider && !blockListenerAttached) {
    blockHandler = async () => { try { await refreshNative() } catch {} }
    provider.on('block', blockHandler)
    blockListenerAttached = true
  }
}

function detachEventListeners() {
  if (window.ethereum) {
    window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
    window.ethereum.removeListener('chainChanged', handleChainChanged)
  }
  if (provider && blockListenerAttached && blockHandler) {
    provider.removeListener('block', blockHandler)
    blockListenerAttached = false
    blockHandler = null
  }
}

async function handleAccountsChanged(accs) { if (!accs || accs.length === 0) disconnect(); else { address.value = accs[0]; await refreshAll() } }

async function handleChainChanged() { await refreshAll() }

function formatUnitsSafe(raw, decimals) { try { return Number(ethers.formatUnits(raw, decimals)).toLocaleString(undefined, { maximumFractionDigits: 6 }) } catch { return '0' } }

function safeString(fn, fb) { return fn().catch(() => fb) }

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s }

function normalizeErr(e) {
  const msg = (e && (e.reason || e.message)) ? (e.reason || e.message) : String(e)
  if (msg.toLowerCase().includes('user rejected')) return 'User rejected the request.'
  return msg
}

async function fetchAudPriceSafely() {
  try {
    const id = (nativeSymbol.value === 'MATIC') ? 'matic-network' : 'ethereum'
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=aud`)
    const json = await res.json()
    audPrice.value = json?.[id]?.aud || null
  } catch { audPrice.value = null }
}

onMounted(async () => {
  if (!window.ethereum) { warning.value = 'MetaMask not detected.'; return }
  provider = new ethers.BrowserProvider(window.ethereum, 'any')
  const accs = await provider.send('eth_accounts', [])
  if (accs && accs.length > 0) {
    signer = await provider.getSigner()
    address.value = accs[0]
    connected.value = true
    await refreshAll()
    attachEventListeners()
  }
})
onBeforeUnmount(() => { detachEventListeners() })

// 自定义代币输入
const customAddress = ref('')
const customLabel = ref('')
function addToken(){
  const ok = addCustomToken(customAddress.value.trim(), customLabel.value.trim())
  if (ok) {
    customAddress.value = ''
    customLabel.value = ''
    refreshTokens()
  }
}

// 排序（余额 asc/desc）
const sortOpen = ref(false)
const sortOrder = ref('desc')
function toggleSortMenu(){ sortOpen.value = !sortOpen.value }
function setSort(order){ sortOrder.value = order; sortOpen.value = false }
function parseBalance(val){
  if (val == null) return 0
  if (typeof val === 'number') return val
  const num = parseFloat(String(val).replace(/,/g, ''))
  return isNaN(num) ? 0 : num
}
const sortedTokens = computed(() => {
  const list = Array.from(tokens)
  const desc = (a,b) => parseBalance(b.displayBalance) - parseBalance(a.displayBalance)
  const asc  = (a,b) => parseBalance(a.displayBalance) - parseBalance(b.displayBalance)
  return list.sort(sortOrder.value === 'desc' ? desc : asc)
})
</script>

<style scoped>
/* ========== MetaMask-like Design ========== */
.mm-page{
  --bg:#fff;
  --text:#0f172a;           /* slate-900 */
  --muted:#6b7280;          /* gray-500 */
  --dim:#94a3b8;            /* slate-400 */
  --blue:#4f46e5;           /* indigo-600 */
  --blue-ink:#4338ca;
  --border:#e5e7eb;
  --rise:#16a34a;
  font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji";
  color:var(--text);
  max-width: 960px;
  margin: 0 auto;
  padding: 24px;
  background: var(--bg);
}

/* 顶部条 */
.mm-topbar{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;}
.mm-account{display:flex;align-items:center;gap:12px;}
.mm-avatar{width:32px;height:32px;border-radius:50%;background: radial-gradient(100% 100% at 30% 20%, #cfe3ff 0%, #b9c8ff 40%, #9db4ff 100%);}
.mm-account-title{font-weight:600;}
.mm-account-line{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);}
.mm-addr{max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mm-link{color:var(--blue);text-decoration:none;cursor:pointer;} /**change the style of this button**/
.mm-link:hover{color:var(--blue-ink);text-decoration:underline;}
.mm-status{display:flex;align-items:center;gap:10px;}
.mm-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;}
.mm-status-text{font-size:14px;color:#334155}

/* 按钮 */
.mm-btn{border:1px solid var(--border);background:#fff;border-radius:999px;padding:6px 12px;cursor:pointer;font-size:14px;}
.mm-btn:hover{opacity:.9;}
.mm-outline{border-color:var(--border)}

/* 英雄区 */
.mm-hero{margin-top:8px;}
.mm-balance{font-size:48px;font-weight:800;letter-spacing:-.02em;}
.mm-subline{margin-top:6px;display:flex;align-items:center;gap:12px;color:var(--muted);font-size:14px;}

/* 操作按钮：一行 */
.mm-actions{display:flex;gap:16px;margin-top:12px;}
.mm-action{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px 0;border:1px solid var(--border);border-radius:16px;background:#fff;cursor:pointer;}
.mm-action-icon{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--blue);color:#fff;font-weight:700;}
.mm-action-text{font-size:14px}

/* 信息条 */
.mm-info{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:8px;}
.mm-card{border:1px solid var(--border);border-radius:16px;padding:16px;}
.mm-card-label{font-size:12px;color:#64748b;margin-bottom:6px;}
.mm-card-title{font-weight:600;}
.mm-card-sub{font-size:12px;color:#64748b;margin-top:4px;}

/* Tabs */
.mm-tabs{display:flex;gap:28px;border-bottom:1px solid var(--border);margin-top:8px;}
.mm-tab{appearance:none;border:none;background:none;padding:14px 0;cursor:pointer;color:#64748b;font-weight:600;position:relative;}
.mm-tab.is-active{color:var(--text);}
.mm-tab.is-active::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:3px;background:var(--text);border-radius:3px 3px 0 0;}

/* 网络栏 */
.mm-networkbar{display:flex;align-items:center;justify-content:space-between;margin-top:16px;}
.mm-net-left{font-weight:600;}
.mm-icon{color:#475569}

/* Sort menu */
.mm-sort-menu{position:absolute;right:0;top:36px;background:#fff;border:1px solid var(--border);border-radius:10px;box-shadow:var(--shadow);padding:6px;z-index:20;min-width:150px}
.mm-sort-item{display:block;width:100%;text-align:left;background:#fff;border:1px solid transparent;border-radius:8px;padding:6px 10px;cursor:pointer;color:#334155}
.mm-sort-item:hover{background:#f8fafc}
.mm-sort-item.active{border-color:#cbd5e1;background:#f1f5f9}

/* Token 列表 */
.mm-tokenlist{margin-top:8px;border:1px solid var(--border);border-radius:16px;overflow:hidden;background:#fff;}
.mm-token{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border);}
.mm-token:last-child{border-bottom:none;}
.mm-token-left{display:flex;align-items:center;gap:12px;}
.mm-token-icon{width:36px;height:36px;border-radius:50%;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-weight:700;color:#1f2937;}
.mm-eth{background: radial-gradient(100% 100% at 30% 20%, #cfe3ff 0%, #b9c8ff 40%, #9db4ff 100%);}
.mm-token-title{font-weight:600;}
.mm-dim{color:#94a3b8;}
.mm-rise{color:var(--rise);font-size:12px;margin-top:2px;}
.mm-token-right{text-align:right;}
.mm-token-amount{font-weight:600;}
.mm-token-sub{font-size:12px;color:#64748b;margin-top:2px;}
.mm-token-footer{display:flex;align-items:center;justify-content:space-between;padding:10px 2px;color:#64748b;font-size:12px;}
.mm-tip{color:#64748b}

/* 提示 */
.mm-warn{color:#b45309;font-size:13px;margin-top:8px;}
.mm-error{color:#dc2626;font-size:13px;margin-top:8px;}

/* 复制成功 Toast */
.mm-toast{position:fixed;left:50%;top:64px;transform:translateX(-50%);background:rgba(15,23,42,.92);color:#fff;padding:10px 14px;border-radius:10px;box-shadow:0 6px 18px rgba(2,6,23,.25);z-index:50;font-size:14px}

/* 自定义代币输入样式 */
.mm-custom{margin-top:12px}
.mm-custom-form{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.mm-note{color:var(--muted);font-size:13px}
.mm-input{height:36px;border:1px solid var(--border);border-radius:10px;padding:0 10px;outline:none}

@media (max-width: 900px){
  .mm-actions{flex-wrap:wrap;}
  .mm-action{flex: 0 0 calc(20% - 16px);}
}
</style>

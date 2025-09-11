<template>
  <div class="max-w-3xl mx-auto p-6 space-y-6">
    <!-- 顶部：连接状态 -->
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Wallet</h1>

      <div class="inline-flex items-center gap-3">
        <button
          v-if="!connected"
          class="px-4 py-2 rounded-2xl border hover:opacity-80"
          @click="connect"
        >
          Connect MetaMask
        </button>

        <div v-else class="flex items-center gap-3">
          <div class="text-sm opacity-80">
            <div class="font-semibold flex items-center gap-2">
              <span class="inline-block w-2 h-2 rounded-full bg-green-500"></span>
              Connected
            </div>
            <div class="flex items-center gap-2 mt-1">
              <span class="truncate">{{ shortAddress }}</span>
              <button class="text-xs underline" @click="copyAddress">Copy</button>
            </div>
          </div>

          <button
            class="px-3 py-1 rounded-2xl border hover:opacity-80"
            @click="disconnect"
            title="Clear connection state"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>

    <!-- 警告/错误 -->
    <p v-if="warning" class="text-amber-600 text-sm">{{ warning }}</p>
    <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

    <!-- 基本信息 -->
    <div v-if="connected" class="grid md:grid-cols-3 gap-4">
      <div class="p-4 rounded-2xl border">
        <div class="text-xs opacity-60 mb-1">Network</div>
        <div class="font-semibold">{{ networkLabel }}</div>
        <div class="text-xs opacity-70 mt-1">Chain ID: {{ chainId }}</div>
      </div>

      <div class="p-4 rounded-2xl border">
        <div class="text-xs opacity-60 mb-1">Native Balance</div>
        <div class="font-semibold">
          {{ nativeBalanceDisplay }} {{ nativeSymbol }}
        </div>
        <div v-if="audPrice" class="text-xs opacity-70 mt-1">
          ≈ {{ nativeToAudDisplay }} AUD
        </div>
      </div>

      <div class="p-4 rounded-2xl border">
        <div class="text-xs opacity-60 mb-1">Account</div>
        <div class="font-semibold break-all">{{ address }}</div>
      </div>
    </div>

    <!-- ERC-20 代币 -->
    <div v-if="connected" class="p-4 rounded-2xl border">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-semibold">Tokens</h2>
        <button class="text-sm underline" @click="refreshTokens" :disabled="loadingTokens">
          {{ loadingTokens ? 'Refreshing…' : 'Refresh' }}
        </button>
      </div>

      <div v-if="tokens.length === 0" class="opacity-70 text-sm">
        No tokens configured for this network.
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="t in tokens"
          :key="t.address"
          class="flex items-center justify-between p-3 rounded-xl border"
        >
          <div class="flex flex-col">
            <div class="font-semibold">
              {{ t.symbol || 'Token' }}
              <span class="opacity-60 text-xs ml-2">{{ t.name }}</span>
            </div>
            <div class="text-xs opacity-70 break-all">{{ t.address }}</div>
          </div>
          <div class="text-right">
            <div class="font-semibold">{{ t.displayBalance }}</div>
            <div class="text-xs opacity-70">{{ t.symbol }}</div>
          </div>
        </div>
      </div>

      <div class="text-xs opacity-70 mt-3">
        Tip: 修改 <code>TOKENS_BY_CHAIN</code> 可添加/删除需要显示的代币（如 PWL-P）。
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, reactive, ref, computed } from 'vue'
import { ethers } from 'ethers'

// === 1) 代币白名单（按链ID区分） ==============================
// 把你的 PWL-P 主网地址替换为真实地址（0x...）。如无则留空或删除该项。
// 例：'0xYourPwlPTokenAddress' => '0x1234...abcd'
const TOKENS_BY_CHAIN = {
  // Ethereum Mainnet chainId = 1
  1: [
    { address: '0xYourPwlPTokenAddress', label: 'PWL-P' }, // ←← 在这里填 PWL-P 地址
    { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', label: 'USDC' },
    { address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', label: 'DAI' },
  ],
  // 其他网络可继续加，例如 Sepolia:
  11155111: [
    // { address: '0x...sepoliaToken', label: 'XYZ' }
  ],
}

// === 2) 最小 ERC-20 ABI（查询余额/精度/符号/名称） ============
const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
]

// === 3) 状态 ================================================
const connected = ref(false)
const address = ref('')
const chainId = ref(null)
const networkLabel = ref('')
const nativeSymbol = ref('ETH') // 大多数 EVM 主网原生代币符号；切链后会重置
const nativeBalance = ref(0n)    // BigInt
const audPrice = ref(null)       // 1 原生币 ≈ AUD 的价格（number）
const tokens = reactive([])      // [{address, symbol, name, decimals, displayBalance}, ...]

const warning = ref('')
const error = ref('')
const loadingTokens = ref(false)

let provider = null
let signer = null
let blockListenerAttached = false
let blockHandler = null

// === 4) 计算属性 ============================================
const shortAddress = computed(() =>
  address.value ? `${address.value.slice(0, 6)}...${address.value.slice(-4)}` : ''
)

const nativeBalanceDisplay = computed(() => {
  try {
    return provider ? ethers.formatEther(nativeBalance.value) : '0'
  } catch {
    return '0'
  }
})

const nativeToAudDisplay = computed(() => {
  if (!audPrice.value) return ''
  const eth = Number(ethers.formatEther(nativeBalance.value))
  const aud = eth * audPrice.value
  return aud.toLocaleString(undefined, { maximumFractionDigits: 2 })
})

// === 5) 连接 / 断开 =========================================
async function connect() {
  error.value = ''
  warning.value = ''
  try {
    if (!window.ethereum) {
      warning.value = 'MetaMask not detected. Please install the extension.'
      return
    }
    provider = new ethers.BrowserProvider(window.ethereum, 'any')
    const accounts = await provider.send('eth_requestAccounts', [])
    signer = await provider.getSigner()
    address.value = accounts[0]
    connected.value = true

    await refreshNetwork()
    await refreshNative()
    await refreshTokens()

    attachEventListeners()
  } catch (e) {
    error.value = normalizeErr(e)
  }
}

function disconnect() {
  // 前端无法“让 MetaMask 真正断开”（需用户在扩展里断开）。
  // 这里清本地 UI 状态，以达到“站点断开”的效果。
  connected.value = false
  address.value = ''
  chainId.value = null
  networkLabel.value = ''
  nativeSymbol.value = 'ETH'
  nativeBalance.value = 0n
  audPrice.value = null
  tokens.splice(0)
  detachEventListeners()
}

// === 6) 刷新逻辑 ============================================
async function refreshAll() {
  if (!connected.value) return
  await refreshNetwork()
  await refreshNative()
  await refreshTokens()
}

async function refreshNetwork() {
  const net = await provider.getNetwork()
  chainId.value = Number(net.chainId)
  // ethers 的 network.name 对部分链可能是 'unknown'，我们自己兜底：
  networkLabel.value = net.name && net.name !== 'unknown' ? capitalize(net.name) : `Chain ${chainId.value}`

  // 原生币符号：常见主网/测试网简单映射（可按需扩展）
  nativeSymbol.value = (chainId.value === 1) ? 'ETH'
    : (chainId.value === 137) ? 'MATIC'
    : (chainId.value === 42161) ? 'ETH' // Arbitrum
    : (chainId.value === 10) ? 'ETH'    // Optimism
    : 'ETH'

  // 拉一次 AUD 汇率（可关）
  fetchAudPriceSafely()
}

async function refreshNative() {
  const bal = await provider.getBalance(address.value)
  nativeBalance.value = bal
}

async function refreshTokens() {
  loadingTokens.value = true
  tokens.splice(0)
  try {
    const list = TOKENS_BY_CHAIN[chainId.value] || []
    for (const item of list) {
      if (!ethers.isAddress(item.address)) continue
      const c = new ethers.Contract(item.address, ERC20_ABI, provider)
      // 并发提速
      const [raw, decimals, symbol, name] = await Promise.all([
        c.balanceOf(address.value),
        c.decimals(),
        safeString(() => c.symbol(), item.label || 'TKN'),
        safeString(() => c.name(), item.label || 'Token'),
      ])
      const display = formatUnitsSafe(raw, decimals)
      tokens.push({
        address: item.address,
        symbol: symbol || item.label || 'TKN',
        name: name || item.label || 'Token',
        decimals,
        displayBalance: display,
      })
    }
  } catch (e) {
    error.value = normalizeErr(e)
  } finally {
    loadingTokens.value = false
  }
}

// === 7) 事件监听（实时刷新） ================================
function attachEventListeners() {
  if (!window.ethereum) return
  window.ethereum.on('accountsChanged', handleAccountsChanged)
  window.ethereum.on('chainChanged', handleChainChanged)
  // 新出块刷新：避免频繁调用，这里每块触发一次余额刷新
  if (provider && !blockListenerAttached) {
    blockHandler = async () => {
      try {
        await refreshNative()
        // 代币余额没必要每块都拉（开销大），可按需每 N 块/点击刷新
      } catch (e) {
        // 静默
      }
    }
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

async function handleAccountsChanged(accs) {
  if (!accs || accs.length === 0) {
    disconnect()
  } else {
    address.value = accs[0]
    await refreshAll()
  }
}

async function handleChainChanged(_hexId) {
  // MetaMask 给的是十六进制字符串；ethers 会自动适配，但我们统一刷新
  await refreshAll()
}

// === 8) 工具函数 ============================================
function formatUnitsSafe(raw, decimals) {
  try {
    return Number(ethers.formatUnits(raw, decimals)).toLocaleString(undefined, { maximumFractionDigits: 6 })
  } catch {
    return '0'
  }
}

function safeString(fn, fallback) {
  return fn().catch(() => fallback)
}

function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

function normalizeErr(e) {
  const msg = (e && (e.reason || e.message)) ? (e.reason || e.message) : String(e)
  // 常见“用户拒绝授权”提示更友好
  if (msg.toLowerCase().includes('user rejected')) return 'User rejected the request.'
  return msg
}

function copyAddress() {
  if (!address.value) return
  navigator.clipboard.writeText(address.value)
}

// AUD 价格：简单从 CoinGecko 拉一次（你也可以关掉这段）
async function fetchAudPriceSafely() {
  try {
    // 仅对常见原生币给价格（ETH/MATIC）；可自行扩展 id 参数
    const id = (nativeSymbol.value === 'MATIC') ? 'matic-network' : 'ethereum'
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=aud`)
    const json = await res.json()
    audPrice.value = json?.[id]?.aud || null
  } catch {
    audPrice.value = null
  }
}

// === 9) 生命周期 ============================================
onMounted(async () => {
  if (!window.ethereum) {
    warning.value = 'MetaMask not detected. Install it to use wallet features.'
    return
  }
  // 如果用户已授权过，直接初始化（不弹窗）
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

onBeforeUnmount(() => {
  detachEventListeners()
})
</script>

<style scoped>
/* 你可以用 Tailwind；这里仅补充极少量样式 */
</style>

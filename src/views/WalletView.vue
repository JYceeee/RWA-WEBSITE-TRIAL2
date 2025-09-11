<template>
  <div class="inline-flex items-center gap-3">
    <button
      v-if="!account"
      class="px-4 py-2 rounded-2xl border hover:opacity-90"
      @click="connect"
    >connect MetaMask
    </button>

    <div v-else class="flex items-center gap-3">
      <span class="text-sm opacity-80">
        🟢Connecting
        <br /> Wallet Address: {{ fullAddress }}</span>

      <!-- 余额显示：ETH -->
      <div class="text-sm">
        <div class="font-semibold">
          {{ displayEth }} {{ nativeSymbol }}
        </div>
        <div v-if="usdPrice && nativeSymbol === 'ETH'" class="opacity-70">
        </div>
      </div>

      <button
        class="px-3 py-1 rounded-2xl border hover:opacity-90"
        @click="disconnect"
        title="Clear connection status on the site"
      >
        disconnect
      </button>
    </div>
  </div>

  <section class="wallet">
    <!-- 顶部资产汇总 -->
    <header class="summary">
      <div class="fiat-total">
        <span class="amount">${{ displayEth }}</span>
      </div>
      <div class="fiat-change" :class="totalChange >= 0 ? 'up' : 'down'">
        {{ totalChange >= 0 ? '+' : '' }}{{ totalChange.toFixed(2) }} AUD ({{ totalChangePct }})
      </div>
      <a class="portfolio-btn" href="#" @click.prevent>Portfolio ↗</a>
    </header>

    <!-- Tabs -->
    <nav class="tabs" aria-label="Asset sections">
      <button class="tab active">Token</button>
      <button class="tab">Decentralised Finance</button>
      <button class="tab">Collectibles</button>
    </nav>

    <!-- 网络选择 & 操作 -->
    <!-- <div class="toolbar">
      <div class="network">
        <select v-model="currentNetwork">
          <option>Ethereum Main Network</option>
          <option>Arbitrum One</option>
          <option>Polygon</option>
        </select>
      </div>
      <div class="actions">
        <button class="circle" title="转账">⇄</button>
        <button class="circle" title="添加">＋</button>
      </div>
    </div> -->

    <!-- 资产列表 -->
    <ul class="asset-list">
      
      <!-- 自定义：贷款本金 PWL-P -->
      <li class="asset-row">
        <div class="left">
          <div class="custom-logo">P</div>
          <div class="meta">
            <div class="name">Loan Principal</div>
            <div class="change flat">+0.00%</div>
          </div>
        </div>
        <div class="right">
          <div class="fiat">#</div>
          <div class="qty muted">无兑换率</div>
        </div>
      </li>

      <!-- 自定义：贷款利息 PWL-I -->
      <li class="asset-row">
        <div class="left">
          <div class="custom-logo">P</div>
          <div class="meta">
            <div class="name">Loan Interest</div>
            <div class="change flat">+0.00%</div>
          </div>
        </div>
        <div class="right">
          <div class="fiat">#</div>
          <div class="qty muted">无兑换率</div>
        </div>
      </li>
        <!-- 如果当前链没配置或余额都为0，你也可以给个提示 -->
        <p v-if="tokenBalances.length === 0" class="import-tip">
          未检测到已配置的贷款代币。请确认网络与合约地址。
        </p>
    </ul>

  </section>
</template>

<script setup>
import { onMounted, onBeforeUnmount,ref, computed } from 'vue';

/** ======= 占位演示数据（替换为你的实时数据） ======= */
const totalFiat = ref('0.58');          // 顶部总资产（法币）
const totalChange = ref(-0.0023);       // 资产净变动（AUD）
const totalChangePct = computed(() => {
  return (totalChange.value * 100).toFixed(2) + '%';
});

const currentNetwork = ref('Ethereum Main Network');
/** ================================================ */

const account = ref(null);
const chainId = ref(null);
const balanceWei = ref(0n);          // BigInt 存 Wei
const usdPrice = ref(null);          // 可选：ETH 的 USD 价格（仅以太坊主网时显示）
let pollTimer = null;
let onAccountsChanged, onChainChanged;

/** 连接 */
async function connect() {
  const { ethereum } = window;
  if (!ethereum) {
    alert('请先安装 MetaMask 插件');
    return;
  }
  try {
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
    account.value = accounts?.[0] ?? null;
    chainId.value = await ethereum.request({ method: 'eth_chainId' });
    persist(account.value);
    attachListeners();
    await refreshAll();
  } catch (err) {
    console.error('连接失败：', err);
  }
}

/** 本地持久化：可选 */
function persist(addr) {
  try {
    if (!addr) localStorage.removeItem('rwa_account');
    else localStorage.setItem('rwa_account', addr);
  } catch {}
}

/** 恢复会话：可选 */
async function restore() {
  const saved = localStorage.getItem('rwa_account');
  if (saved) {
    account.value = saved;
    const { ethereum } = window;
    if (ethereum) chainId.value = await ethereum.request({ method: 'eth_chainId' });
  }
}

/** 读取余额（Wei） */
async function loadBalance() {
  if (!account.value) return;
  const { ethereum } = window;
  if (!ethereum) return;
  try {
    const hexWei = await ethereum.request({
      method: 'eth_getBalance',
      params: [account.value, 'latest'],
    });
    // hex -> BigInt
    balanceWei.value = BigInt(hexWei);
  } catch (e) {
    console.error('获取余额失败：', e);
  }
}

/** （可选）获取 ETH/USD 价格，仅当在以太坊主网时显示 */
async function loadUsdPriceIfMainnet() {
  // 以太坊主网 chainId === '0x1'
  if (chainId.value !== '0x1') {
    usdPrice.value = null;
    return;
  }
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd'
    );
    const data = await res.json();
    usdPrice.value = data?.ethereum?.usd ?? null;
  } catch (e) {
    console.warn('获取价格失败：', e);
    usdPrice.value = null;
  }
}

/** 统一刷新：余额  */
async function refreshAll() {
  await loadBalance();
  await loadUsdPriceIfMainnet();
  await loadTokenBalances(); // 新增：加载代币余额
  startPolling();
}

async function loadTokenBalances() {
  tokenBalances.value = [];
  if (!account.value || !chainId.value) return;

  const list = TOKEN_MAP[chainId.value] || [];
  if (!list.length) return; // 当前链没配置代币

  const user = account.value;
  const out = [];

  for (const t of list) {
    try {
      const raw = await fetchErc20Balance(t.address, user);
      const formatted = formatUnits(raw, t.decimals);
      out.push({
        ...t,
        raw,
        formatted
      });
    } catch (e) {
      console.warn(`读取 ${t.name} 失败:`, e);
      out.push({
        ...t,
        raw: 0n,
        formatted: '0.0000'
      });
    }
  }

  tokenBalances.value = out;
}


/** 监听器 */
function attachListeners() {
  const { ethereum } = window;
  if (!ethereum) return;

  detachListeners();

  onAccountsChanged = async (accs) => {
    const next = accs?.[0] ?? null;
    account.value = next;
    persist(next);
    await refreshAll();
  };

  onChainChanged = async (_chainId) => {
    chainId.value = _chainId;
    await refreshAll();
  };

  ethereum.on('accountsChanged', onAccountsChanged);
  ethereum.on('chainChanged', onChainChanged);
}

function detachListeners() {
  const { ethereum } = window;
  if (!ethereum) return;
  if (onAccountsChanged) ethereum.removeListener('accountsChanged', onAccountsChanged);
  if (onChainChanged)    ethereum.removeListener('chainChanged', onChainChanged);
  onAccountsChanged = null;
  onChainChanged = null;
}

/** 轮询刷新，避免外部转账后余额不同步 */
function startPolling() {
  stopPolling();
  if (!account.value) return;
  pollTimer = setInterval(loadBalance, 15000); // 15s 刷新一次
}
function stopPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = null;
}

onMounted(async () => {
  await restore();
  if (account.value) {
    attachListeners();
    await refreshAll();
  }
});
onBeforeUnmount(() => {
  stopPolling();
  detachListeners();
});

/** 工具：地址展示 */
const fullAddress = computed(() => account.value || '');
//   account.value ? `${account.value.slice(0, 6)}...${account.value.slice(-4)}` : ''
// );

/** 工具：Wei -> ETH（字符串） */
function formatEther(weiBigInt) {
  const negative = weiBigInt < 0n;
  let wei = negative ? -weiBigInt : weiBigInt;
  const base = 1000000000000000000n; // 1e18
  const whole = wei / base;
  const frac = wei % base;

  // 保留 4 位小数（你也可以改成 2/6/8 位）
  const fracStr = (frac + '').padStart(18, '0').slice(0, 4);
  return `${negative ? '-' : ''}${whole}.${fracStr}`;
}

const displayEth = computed(() => formatEther(balanceWei.value));

/** 链原生代币符号（只覆盖常见链，可自行补充） */
const nativeSymbol = computed(() => {
  switch (chainId.value) {
    case '0x1':  return 'ETH';
    case '0x38': return 'BNB';
    case '0x89': return 'MATIC';
    case '0xa':  return 'ETH'; // Optimism
    case '0xa4b1': return 'ETH'; // Arbitrum
    default: return 'ETH';
  }
});

/** 显示 USD（只在主网 ETH 时有价格） */
const displayUsd = computed(() => {
  if (!usdPrice.value) return null;
  const eth = Number(formatEther(balanceWei.value)); // 轻度转换用于显示
  const usd = eth * Number(usdPrice.value);
  return usd.toLocaleString(undefined, { maximumFractionDigits: 2 });
});

// ===== 新增：总资产与 ETH 估值文本 =====

// 顶部 “$ 总资产” 显示：这里只用 ETH 估值演示（其它币种你后续加到 total 里）
const displayTotalFiat = computed(() => {
  // 当未连钱包或没价格时就显示 0.00
  if (!account.value) return '0.00';
  const eth = Number(formatEther(balanceWei.value));
  if (!usdPrice.value) return '0.00';
  // 这里用 USD，当你有 AUD 汇率时把 usd -> aud 即可
  const usd = eth * Number(usdPrice.value);
  return usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
});

// 列表里 ETH 的法币文本
const ethFiatText = computed(() => {
  if (!account.value || !usdPrice.value) return '0 aud';
  const eth = Number(formatEther(balanceWei.value));
  const usd = eth * Number(usdPrice.value);
  // 目前只是展示样式写成 aud；之后你接入汇率再把 USD->AUD 即可
  const audLike = usd; 
  return `${audLike.toLocaleString(undefined, { maximumFractionDigits: 5 })} aud`;
});

// === 你的 ERC-20 代币清单（按网络分组，可先只做主网） ===
const TOKEN_MAP = {
  '0x1': [ // Ethereum Mainnet
    {
      key: 'PWL-P',
      name: 'Loan Principal',
      address: '0xYOUR_PWL_P_ADDRESS', // TODO: 填真实合约
      decimals: 18,                     // TODO: 若不同请改
      symbol: 'PWL-P'
    },
    {
      key: 'PWL-I',
      name: 'Loan Interest',
      address: '0xYOUR_PWL_I_ADDRESS', // TODO: 填真实合约
      decimals: 18,
      symbol: 'PWL-I'
    }
  ]
};

// 读取到的代币余额（人类可读字符串）
const tokenBalances = ref([]); // [{key,name,symbol,raw,formatted,address},...]

// --- ERC-20 balanceOf 原生编码（不引入外部库） ---
function encodeBalanceOfData(userAddr) {
  // keccak256("balanceOf(address)") 前4字节：0x70a08231
  const selector = '0x70a08231';
  const addr = userAddr.toLowerCase().replace(/^0x/, '').padStart(64, '0'); // 32字节填充
  return selector + addr;
}

function hexToBigInt(hex) {
  if (!hex || hex === '0x') return 0n;
  return BigInt(hex);
}

function formatUnits(valueBigInt, decimals) {
  const negative = valueBigInt < 0n;
  let val = negative ? -valueBigInt : valueBigInt;
  const base = BigInt(10) ** BigInt(decimals);
  const whole = val / base;
  const frac = val % base;
  // 显示 4 位小数（可按需调整）
  const fracStr = (frac + '').padStart(decimals, '0').slice(0, 4);
  return `${negative ? '-' : ''}${whole}.${fracStr}`;
}

// 单枚代币余额
async function fetchErc20Balance(tokenAddress, userAddr) {
  const { ethereum } = window;
  const data = encodeBalanceOfData(userAddr);
  const result = await ethereum.request({
    method: 'eth_call',
    params: [
      {
        to: tokenAddress,
        data
      },
      'latest'
    ]
  });
  return hexToBigInt(result);
}

// 如果想动态获取 decimals/symbol，可再写 eth_call 调用 0x313ce567 (decimals) / 0x95d89b41 (symbol)

/** 取消连接（软断开） */
function disconnect() {
  account.value = null;
  chainId.value = null;
  balanceWei.value = 0n;
  usdPrice.value = null;

  persist(null);
  stopPolling();
  detachListeners();
}

</script>

<style scoped>
/* 主题色（浅色） */
:root {
  --bg: #ffffff;
  --card: #f7f8fa;
  --text: #111827;
  --muted: #6b7280;
  --border: #e5e7eb;
  --brand: #3b82f6;
  --up: #16a34a;
  --down: #ef4444;
  --shadow: 0 6px 16px rgba(17, 24, 39, 0.06);
}

.wallet {
  max-width: 760px;
  margin: 24px auto;
  padding: 16px 20px 40px;
  background: var(--bg);
  color: var(--text);
}

.summary {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    "total btn"
    "change btn";
  row-gap: 6px;
  align-items: center;
  margin-bottom: 18px;
}

.fiat-total {
  grid-area: total;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.fiat-total .amount {
  font-size: 40px;
  font-weight: 800;
  letter-spacing: 0.3px;
}
.eye {
  border: none;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
  opacity: .7;
}

.portfolio-btn {
  grid-area: btn;
  background: var(--brand);
  color: #fff;
  border-radius: 12px;
  padding: 10px 14px;
  text-decoration: none;
  box-shadow: var(--shadow);
}
.portfolio-btn:hover { opacity: .95; }

.fiat-change {
  grid-area: change;
  font-size: 14px;
  color: var(--muted);
}
.fiat-change.up { color: var(--up); }
.fiat-change.down { color: var(--down); }

/* Tabs */
.tabs {
  display: flex;
  gap: 28px;
  border-bottom: 1px solid var(--border);
  margin-top: 10px;
}
.tab {
  background: transparent;
  border: none;
  padding: 12px 0;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  position: relative;
}
.tab.active {
  color: var(--text);
}
.tab.active::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: -1px;
  height: 2px;
  background: var(--text);
}

/* Toolbar */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 14px 0 8px;
}
.network select {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--card);
  border-radius: 12px;
  padding: 10px 14px;
  box-shadow: var(--shadow);
  color: var(--text);
}
.actions {
  display: flex;
  gap: 10px;
}
.circle {
  width: 40px; height: 40px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--card);
  box-shadow: var(--shadow);
  cursor: pointer;
}

/* Asset list */
.asset-list {
  list-style: none;
  padding: 0; margin: 10px 0 4px;
  display: grid;
  gap: 8px;
}
.asset-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow: var(--shadow);
}
.left {
  display: flex; align-items: center; gap: 12px;
}
.logo {
  width: 32px; height: 32px; border-radius: 8px;
}
.custom-logo {
  width: 32px; height: 32px;
  display: grid; place-items: center;
  border-radius: 8px;
  background: #111827; color: #fff; font-weight: 700;
}
.meta .name {
  font-weight: 700;
}
.meta .change {
  font-size: 12px; margin-top: 2px;
}
.meta .change.up { color: var(--up); }
.meta .change.down { color: var(--down); }
.meta .change.flat { color: var(--muted); }

.right {
  text-align: right;
}
.right .fiat {
  font-weight: 700;
}
.qty {
  font-size: 12px;
  color: var(--muted);
}
.qty.muted { color: var(--muted); }

.import-tip {
  text-align: center;
  color: var(--muted);
  margin-top: 14px;
}
.import-tip a {
  color: var(--brand);
  text-decoration: underline;
}

@media (max-width: 480px) {
  .summary .fiat-total .amount { font-size: 32px; }
  .asset-row { padding: 12px; }
}
</style>
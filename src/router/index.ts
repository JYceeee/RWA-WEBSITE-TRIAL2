import { createRouter, createWebHistory } from 'vue-router'
import WalletView from '@/views/WalletView.vue'
import PortfolioView from '@/views/PortfolioView.vue' 

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/wallet', name: 'wallet', component: WalletView },
    { path: '/portfolio', name: 'portfolio', component: PortfolioView },
    { path: '/', redirect: '/wallet' }
    // ... 其他路由
  ],
})

export default router
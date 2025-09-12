import { createRouter, createWebHistory } from 'vue-router'
import WalletView from '/src/views/WalletView.vue'
import PortfolioView from '/src/views/PortfolioView.vue' 
import kycService from '/src/components/kycService.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/wallet', name: 'wallet', component: WalletView },
    { path: '/portfolio', name: 'portfolio', component: PortfolioView },
    { path: '/', redirect: '/wallet' },
    { path: '/kycService', component: kycService },
    // ... 其他路由
  ],
})

export default router
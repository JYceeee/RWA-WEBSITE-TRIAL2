import { createRouter, createWebHistory } from 'vue-router'
import WalletView from '/src/views/WalletView.vue'
import PortfolioView from '/src/views/PortfolioView.vue' 
import ProjectsView from '/src/views/ProjectsView.vue'
import DetailPage from '/src/views/DetailPage.vue'
import ProfileView from '/src/views/ProfileView.vue'
import LoginView from '/src/views/LoginView.vue'
import SignupView from '/src/views/SignupView.vue'
import kycService from '/src/components/kycService.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/wallet' },
    { path: '/wallet', name: 'wallet', component: WalletView },
    { path: '/portfolio', name: 'portfolio', component: PortfolioView },
    { path: '/projects', name: 'projects', component: ProjectsView },
    { path: '/detail/:code?', name: 'detail', component: DetailPage, props: true },
    { path: '/profile', name: 'profile', component: ProfileView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/signup', name: 'signup', component: SignupView },
    { path: '/kycService', component: kycService },
    // ... 其他路由
  ],
})

export default router
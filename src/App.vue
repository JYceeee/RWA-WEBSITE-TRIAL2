<!-- src/App.vue -->
<template>
  <div id="app">
    <AppHeader
      :route="route"
      @navigate="go"
      @search="handleSearch"
    />
    <router-view />  
    <main v-if="route==='home'">
      <HomeView @notify="alertMsg" />
    </main>
    <main v-else-if="route==='projects'" class="container">
      <ProjectsView />
    </main>
    <main v-else-if="route==='portfolio'" class="container">
      <PortfolioView />
    </main>
    <main v-else-if="route==='kycService'" class="container">
      <kycService  @navigate="go" />
    </main>
    <main v-else-if="route==='login'" class="auth-wrap">
      <LoginView @notify="alertMsg" @navigate="go" />
    </main>
    <main v-else-if="route==='signup'" class="auth-wrap">
      <SignupView @notify="alertMsg" @navigate="go" />
    </main>
    <main v-else-if="route==='profile'" class="container">
      <ProfileView @navigate="go" @notify="alertMsg" />
    </main>
    <main v-else-if="route==='wallet'" class="container">
      <WalletView @navigate="go" @notify="alertMsg" />
    </main>
    <AppFooter />
  </div>
</template>


<script>
import AppHeader from './components/AppHeader.vue'
import HomeView from './views/HomeView.vue'
import ProjectsView from './views/ProjectsView.vue'
import PortfolioView from './views/PortfolioView.vue'
import LoginView from './views/LoginView.vue'
import SignupView from './views/SignupView.vue'
import ProfileView from './views/ProfileView.vue'
import WalletView from './views/WalletView.vue'
import kycService from './components/kycService.vue'
import AppFooter from './components/AppFooter.vue'

export default {
  name: 'App',
  components: { AppHeader, AppFooter, HomeView, ProjectsView, LoginView, SignupView, ProfileView, WalletView, PortfolioView, kycService },
  data(){
    return { 
      route: 'home',
      user: null
    }
  },
  methods: {
    go(name){
      this.route = name
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },

    alertMsg(msg){ alert(msg) },
    handleSearch(q){
      const v = (q || '').toLowerCase().trim()
      if(!v) return
      if(v.includes('project')) this.go('projects')
      else if(v.includes('login')) this.go('login')
      else if(v.includes('signup') || v.includes('register')) this.go('signup')
      else alert('No matching page found.')
    }
  }
}
</script>

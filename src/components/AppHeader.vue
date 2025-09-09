<!-- src/components/AppHeader.vue -->
<template>
  <header class="header">
    <div class="container nav">
      <div class="left">
        <a class="brand" href="#" @click.prevent="navigate('home')">
          <img src="/icons/RWA-logo.png" alt="Mortgage RWA" class="brand-logo" />
        </a>
        <nav class="menu" aria-label="Primary">
          <a :class="{active: route==='projects'}" href="#" @click.prevent="navigate('projects')">Projects</a>
          <a href="#" @click.prevent="noop">Wallet</a>
          <a href="#" @click.prevent="noop">More ▾</a>
        </nav>
      </div>

      <div class="right">
        <!-- Search -->
        <div class="search-wrapper">
          <form class="search-form" @submit.prevent="submitSearch">
            <input
              ref="searchInput"
              type="text"
              class="search-input"
              :class="{ expanded: searchOpen }"
              placeholder="Search..."
              v-model="searchText"
            />
            <button type="button" class="search-toggle" @click="toggleSearch">
              <img src="/icons/search-icon.png" alt="Search" />
            </button>
          </form>
        </div>

        <!-- Auth -->
        <a class="btn ghost" href="#" @click.prevent="navigate('login')">Log in</a>
        <a class="btn orange" href="#" @click.prevent="navigate('signup')">Sign up</a>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader',
  props: {
    route: { type: String, required: true }
  },
  data(){
    return { searchOpen: false, searchText: '' }
  },
  methods: {
    noop(){},
    navigate(name){ this.$emit('navigate', name); this.closeSearch(); },
    toggleSearch(){
      this.searchOpen = !this.searchOpen
      this.$nextTick(()=>{ if(this.searchOpen && this.$refs.searchInput) this.$refs.searchInput.focus() })
    },
    closeSearch(){
      this.searchOpen = false
      this.searchText = ''
    },
    submitSearch(){
      this.$emit('search', this.searchText)
    },
    onDocClick(e){
      const input = this.$refs.searchInput
      const btn = this.$el.querySelector('.search-toggle')
      if(!input) return
      if(this.searchOpen && !input.contains(e.target) && !btn.contains(e.target)){
        this.closeSearch()
      }
    }
  },
  mounted(){ document.addEventListener('click', this.onDocClick) },
  beforeUnmount(){ document.removeEventListener('click', this.onDocClick) }
}
</script>
<style scoped>
.icon-btn {
  margin-right: 10px;
  border: none;
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.icon-btn:focus { outline: 2px solid #94a3b8; outline-offset: 2px; }
</style>
<template>
  <div id="app">
    <!-- Header -->
    <header class="header">
      <div class="container nav">
        <div class="left">
          <a class="brand" @click.prevent="go('home')" href="#">
            <img src="/icons/RWA.png" alt="Mortgage RWA" class="brand-logo" />
          </a>
          <nav class="menu" aria-label="Primary">
            <a :class="{active: route==='projects'}" href="#" @click.prevent="go('projects')">Projects</a>
            <a href="#" @click.prevent="() => {}">Wallet</a>
            <a href="#" @click.prevent="() => {}">More ▾</a>
          </nav>
        </div>

        <div class="right">
          <!-- Search -->
          <div class="search-wrapper">
            <form class="search-form" @submit.prevent="handleSearch">
              <input
                ref="searchInput"
                type="text"
                class="search-input"
                :class="{ expanded: searchOpen }"
                placeholder="Search..."
              />
              <button type="button" class="search-toggle" @click="toggleSearch">
                <img src="/icons/search-icon.png" alt="Search" />
              </button>
            </form>
          </div>

          <!-- Auth -->
          <a class="btn ghost" href="#" @click.prevent="go('login')">Log in</a>
          <a class="btn orange" href="#" @click.prevent="go('signup')">Sign up</a>
        </div>
      </div>
    </header>

    <!-- Views -->
    <main v-if="route==='home'">
      <!-- Hero + Highlights -->
      <section class="container hero">
        <div class="grid">
          <div>
            <h1 class="headline">Invest in RWA Property<br />Loans with Daily Returns</h1>
            <p class="sub">
              Access verified Real World Assets (RWA) — mortgage-backed loans, tokenized for secure and transparent investing.
            </p>

            <form class="email-row" @submit.prevent= "alertMsg('Thanks! We will be in touch.')">
              <label class="sr-only" for="email">Email</label>
              <input class="input" id="email" name="email" type="email" placeholder="Enter your email" required />
              <button class="btn primary" type="submit">Get started</button>
            </form>

            <p class="foot">By continuing, you agree to our Terms and acknowledge our Privacy Policy.</p>
          </div>

          <div class="cards" aria-label="Highlights">
            <article class="card" aria-labelledby="listing-title">
              <h3 id="listing-title">New Listing</h3>
              <ul class="list">
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>AM-004 • Sydney CBD Apartment Loan</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Loan Size: $2,500,000</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Est. Yield (IRR): 8.2%</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Term: 24 months</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Status: Open for investment</span></li>
              </ul>
            </article>

            <article class="card" aria-labelledby="news-title">
              <h3 id="news-title">News</h3>
              <ul class="list">
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Daily accrual smart contract upgraded to V2 (more efficient gas usage).</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>New partnership with XYZ Audit for RWA loan verification.</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Join over 4,000+ approvals already growing with Mortgage RWA.</span></li>
                <li class="li"><span class="check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span>Upcoming listing: Melbourne Office Loan AM-005.</span></li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="section">
        <div class="container">
          <header class="faq-header">
            <h2 class="faq-heading">Frequently asked questions</h2>
            <p class="faq-sub">Everything you need to know about the product and billing.</p>
          </header>

          <div class="faq-grid">
            <article class="faq-item"><div class="faq-icon">♡</div><h3 class="faq-title">Is there a free trial available?</h3><p class="faq-desc">Yes, you can try us for free for 30 days.</p></article>
            <article class="faq-item"><div class="faq-icon">⇄</div><h3 class="faq-title">Can I change my plan later?</h3><p class="faq-desc">Of course—pricing scales with your company.</p></article>
            <article class="faq-item"><div class="faq-icon">◎</div><h3 class="faq-title">What is your cancellation policy?</h3><p class="faq-desc">Cancel anytime and we’ll refund the difference already paid.</p></article>
            <article class="faq-item"><div class="faq-icon">▣</div><h3 class="faq-title">Can info be added to an invoice?</h3><p class="faq-desc">For now, add info to the workspace name.</p></article>
            <article class="faq-item"><div class="faq-icon">⧉</div><h3 class="faq-title">How does billing work?</h3><p class="faq-desc">Plans are per workspace, not per account.</p></article>
            <article class="faq-item"><div class="faq-icon">✉</div><h3 class="faq-title">How do I change my account email?</h3><p class="faq-desc">Use account settings from a computer.</p></article>
          </div>

          <div class="faq-cta">
            <div class="faq-cta-avatars" aria-hidden="true">
              <span class="avatar">A</span><span class="avatar">B</span><span class="avatar">C</span>
            </div>
            <h3 class="faq-cta-title">Still have questions?</h3>
            <p class="faq-cta-sub">Can’t find the answer you’re looking for? Please chat to our friendly team.</p>
            <a href="#" class="btn primary">Get in touch</a>
          </div>
        </div>
      </section>

      <!-- Downloading App -->
      <section class="section wallet">
        <div class="container wallet-grid">
          <div class="wallet-visual">
            <img src="/icons/mobile-app-preview.png" alt="Mortgage RWA Wallet mobile preview" class="wallet-phone" />
          </div>
          <div class="wallet-copy">
            <span class="badge">New</span>
            <h2 class="wallet-title">Mortgage RWA Wallet</h2>
            <p class="wallet-sub">一站式管理你的 RWA 资产：<strong>收款</strong>、<strong>转账</strong>、<strong>兑换</strong>、<strong>买入</strong>都在一个安全的钱包中完成。</p>
            <ul class="wallet-feats"><li>非托管，自持私钥</li><li>每日收益明细与通知</li><li>法币通道（合规可用地区）</li><li>多链支持（EVM 优先）</li></ul>
            <div class="store-row">
              <a class="store-btn ios" href="#"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M16.365 1.43c.03 1.09-.4 1.9-1.01 2.63-.68.83-1.83 1.47-2.96 1.38-.13-1.04.35-2 .95-2.66.74-.83 1.99-1.46 3.02-1.35zM20.77 17.38c-.53 1.23-.8 1.77-1.5 2.86-1 1.53-2.41 3.43-4.17 3.45-1.56.02-1.97-1.01-4.1-1.01-2.13 0-2.59 1-4.14 1.03-1.77.03-3.13-1.65-4.14-3.17C.7 18.15-.52 14.34.9 11.5c1.01-2.01 2.82-3.29 4.96-3.32 1.54-.03 2.99 1.04 4.1 1.04 1.1 0 2.9-1.28 4.89-1.09.83.04 3.17.34 4.67 2.56-3.99 2.23-3.35 8.09 1.25 9.69z" fill="currentColor"/></svg><span>App Store</span></a>
              <a class="store-btn and" href="#"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M3.6 1.8l12.3 9-12.3 9c-.37-.21-.6-.6-.6-1.07V2.87c0-.47.23-.86.6-1.07zm13.78 9L18 9.34 6.36 1.8l10.02 11zm0 0L6.36 22.2 18 14.66l-.62-.82zM19.1 13.88l2.9-1.88-2.9-1.88c-.2-.13-.46-.07-.6.13l-1.2 1.75 1.2 1.75c.14.2.4.26.6.13z" fill="currentColor"/></svg><span>Google Play</span></a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Projects -->
    <main class="container" v-else-if="route==='projects'">
      <h1 class="headline">Property Loans</h1>
      <div class="loan-grid">
        <article class="loan-card"><img src="/pics/TYMU.png" class="loan-img" alt="TYMU"/>
            <h3>TYMU</h3>
            <p>Body text for whatever you’d like to add more to the subheading.</p>
            <a href="#" class="btn small">Detail</a>
        </article>
        <article class="loan-card"><img src="/pics/SQNB.png" class="loan-img" alt="SQNB"/>
            <h3>SQNB</h3>
            <p>Body text for whatever you’d like to expand on the main point.</p>
            <a href="#" class="btn small">Detail</a>
        </article>
        <article class="loan-card"><img src="/pics/LZYT.png" class="loan-img" alt="LZYT"/>
            <h3>LZYT</h3>
            <p>Body text for whatever you’d like to share more.</p>
            <a href="#" class="btn small">Detail</a>
        </article>
        </div>
    <div class="loan-grid">
        <article class="loan-card"><img src="/pics/YYD.png" class="loan-img" alt="YYD"/>
            <h3>YYD</h3>
            <p>Body text for whatever you’d like to add more to the subheading.</p>
            <a href="#" class="btn small">Detail</a>
        </article>
      </div>
    </main>

    <!-- Login -->
    <main class="auth-wrap" v-else-if="route==='login'">
      <div class="auth-card">
        <div class="auth-logo"><img src="/icons/RWA-logo.png" alt="Mortgage RWA" /></div>
        <h1 class="auth-title">Log in to your account</h1>
        <p class="auth-sub">Welcome back! Please enter your details.</p>
        <div class="auth-tabs">
          <a href="#" class="auth-tab" @click.prevent="go('signup')">Sign up</a>
          <span class="auth-tab active">Log in</span>
        </div>
        <form class="auth-form" @submit.prevent="alertMsg('Logged in (demo)')">
          <label for="lemail" class="auth-label">Email</label>
          <input id="lemail" type="email" class="input auth-input" placeholder="Enter your email" required />
          <label for="lpass" class="auth-label">Password</label>
          <input id="lpass" type="password" class="input auth-input" placeholder="••••••••" required />
          <div class="auth-row">
            <label class="auth-check"><input type="checkbox" /> <span>Remember for 30 days</span></label>
            <a href="#" class="auth-link">Forgot password</a>
          </div>
          <button class="btn orange auth-submit" type="submit">Sign in</button>
          <button class="btn auth-social" type="button">Sign in with Google</button>
          <p class="auth-alt">Don’t have an account? <a href="#" class="auth-link" @click.prevent="go('signup')">Sign up</a></p>
        </form>
      </div>
    </main>

    <!-- Sign up -->
    <main class="auth-wrap" v-else-if="route==='signup'">
      <div class="auth-card">
        <div class="auth-logo"><img src="/icons/RWA.png" alt="Mortgage RWA" /></div>
        <h1 class="auth-title">Create an account</h1>
        <form class="auth-form" @submit.prevent="alertMsg('Signed up (demo)')">
          <input type="email" class="input auth-input" placeholder="Enter your email" required />
          <button class="btn orange auth-submit" type="submit">Get started</button>
          <div class="auth-or"><span>OR</span></div>
          <button class="btn auth-social" type="button">Sign up with Google</button>
          <button class="btn auth-social" type="button">Sign up with Facebook</button>
          <button class="btn auth-social" type="button">Sign up with Apple</button>
          <p class="auth-alt">Already have an account? <a href="#" class="auth-link" @click.prevent="go('login')">Log in</a></p>
        </form>
      </div>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container footer-top">
        <div class="footer-brand">
          <img src="/icons/RWA.png" alt="Mortgage RWA Logo" class="footer-logo" />
          <p class="footer-tagline">Design amazing digital experiences that create more happy in the world.</p>
        </div>

        <div class="footer-links">
          <div><h4>Product</h4><ul>
            <li><a href="#">Overview</a></li>
            <li><a href="#">Features</a></li>
            <li><a href="#">Solutions <span class="new">New</span></a></li>
            <li><a href="#">Tutorials</a></li>
            <li><a href="#">Pricing</a></li>
            <li><a href="#">Releases</a></li></ul></div>
          <div><h4>Company</h4><ul>
            <li><a href="#">About us</a></li>
            <li><a href="#">Careers</a></li>
            <li><a href="#">Press</a></li>
            <li><a href="#">News</a></li>
            <li><a href="#">Media kit</a></li>
            <li><a href="#">Contact</a></li></ul></div>
          <div><h4>Resources</h4><ul>
            <li><a href="#">Blog</a></li>
            <li><a href="#">Newsletter</a></li>
            <li><a href="#">Events</a></li>
            <li><a href="#">Help centre</a></li>
            <li><a href="#">Tutorials</a></li>
            <li><a href="#">Support</a></li></ul></div>
          <div><h4>Social</h4><ul>
            <li><a href="#">Twitter</a></li>
            <li><a href="#">LinkedIn</a></li>
            <li><a href="#">Facebook</a></li>
            <li><a href="#">GitHub</a></li>
            <li><a href="#">AngelList</a></li>
            <li><a href="#">Dribbble</a></li></ul></div>
          <div><h4>Legal</h4><ul>
            <li><a href="#">Terms</a></li>
            <li><a href="#">Privacy</a></li>
            <li><a href="#">Cookies</a></li>
            <li><a href="#">Licenses</a></li>
            <li><a href="#">Settings</a></li>
            <li><a href="#">Contact</a></li></ul></div>
        </div>
      </div>

      <div class="container footer-bottom">
        <p>© 2025 Mortgage RWA. All rights reserved.</p>
        <div class="social-icons">
          <a href="#"><img src="\icons\X-logo.png" alt="X" /></a>
          <a href="#"><img src="\icons\Linkedin-logo.png" alt="LinkedIn" /></a>
          <a href="#"><img src="\icons\facebook-logo.png" alt="Facebook" /></a>
          <a href="#"><img src="\icons\github-logo.png" alt="GitHub" /></a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return { route: 'home', searchOpen: false }
  },
  methods: {
    go(name){ this.route = name; this.closeSearch(); window.scrollTo({top:0, behavior:'smooth'}) },
    alertMsg(msg){ alert(msg) },
    toggleSearch(){
      this.searchOpen = !this.searchOpen
      this.$nextTick(()=>{ if(this.searchOpen && this.$refs.searchInput) this.$refs.searchInput.focus() })
    },
    closeSearch(){
      this.searchOpen = false
      if(this.$refs.searchInput) this.$refs.searchInput.value = ''
    },
    handleSearch(){
      const q = (this.$refs.searchInput?.value || '').toLowerCase().trim()
      if(!q) return
      if(q.includes('project')) this.go('projects')
      else if(q.includes('login')) this.go('login')
      else if(q.includes('signup') || q.includes('register')) this.go('signup')
      else alert('No matching page found.')
    },
    onDocClick(e){
      const input = this.$refs.searchInput
      const btn = this.$el.querySelector('.search-toggle')
      if(!input) return
      if(this.searchOpen && !input.contains(e.target) && !btn.contains(e.target)) this.closeSearch()
    }
  },
  mounted(){ document.addEventListener('click', this.onDocClick) },
  beforeUnmount(){ document.removeEventListener('click', this.onDocClick) }
}
</script>
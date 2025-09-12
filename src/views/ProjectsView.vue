<template>
  <div>
    <h1 class="headline">Property Loans</h1>
    <div class="load-grid">
      <p>add a filter here for assettype</p>
    </div>
    <div class="loan-grid">
      <article class="loan-card"><img src="/pics/TYMU.png" class="loan-img" alt="TYMU"/>
        <h3>TYMU</h3>
        <p>Body text for whatever you’d like to add more to the subheading.</p>
        <!-- <p>‼️Not available</p> -->
        <div class="loan-actions">
          <a href="#" class="btn small primary">Buy</a>
          <a href="#" class="btn small orange">Sell</a>
          <a href="#" class="btn small" @click.prevent="openDetail('TYMU')">Detail</a>
        </div>
      </article>
      <article class="loan-card"><img src="/pics/SQNB.png" class="loan-img" alt="SQNB"/>
        <h3>SQNB</h3>
        <p>Body text for whatever you’d like to expand on the main point.</p>
        <div class="loan-actions">
          <a href="#" class="btn small primary">Buy</a>
          <a href="#" class="btn small orange">Sell</a>
          <a href="#" class="btn small" @click.prevent="openDetail('SQNB')">Detail</a>
        </div>
      </article>
      <article class="loan-card"><img src="/pics/LZYT.png" class="loan-img" alt="LZYT"/>
        <h3>LZYT</h3>
        <p>Body text for whatever you’d like to share more.</p>
        <div class="loan-actions">
          <a href="#" class="btn small primary">Buy</a>
          <a href="#" class="btn small orange">Sell</a>
          <a href="#" class="btn small" @click.prevent="openDetail('LZYT')">Detail</a>
        </div>
      </article>
    </div>
    <div class="loan-grid">
      <article class="loan-card"><img src="/pics/YYD.png" class="loan-img" alt="YYD"/>
        <h3>YYD</h3>
        <p>Body text for whatever you’d like to add more to the subheading.</p>
        <div class="loan-actions">
          <a href="#" class="btn small primary">Buy</a>
          <a href="#" class="btn small orange">Sell</a>
          <a href="#" class="btn small" @click.prevent="openDetail('YYD')">Detail</a>
        </div>
      </article>
    </div>
  </div>
</template>

<script>
export default { 
  name: 'ProjectsView',
  methods: {
    openDetail(code){
      const products = {
        TYMU: {
          code: 'TYMU',
          name: 'TYMU Property Loan',
          introTitle: 'Prime Residential Mortgage Backed Loan',
          introContent: '该项目用于购买/再融资优质住宅物业，具有稳定租金与较低 LVR。',
          metrics: {
            currentElaraPrice: 'A$1.00',
            collateralPropertyValue: 'A$1,250,000',
            rentalIncome: 'A$4,500 / month',
            targetLoanYield: '6.5% p.a.'
          }
        },
        SQNB: {
          code: 'SQNB',
          name: 'SQNB Property Loan',
          introTitle: 'Commercial Mortgage Loan',
          introContent: '面向小型商业物业的抵押贷款，现金流稳定，适合稳健配置。',
          metrics: {
            currentElaraPrice: 'A$1.02',
            collateralPropertyValue: 'A$2,400,000',
            rentalIncome: 'A$12,800 / month',
            targetLoanYield: '7.2% p.a.'
          }
        },
        LZYT: {
          code: 'LZYT',
          name: 'LZYT Property Loan',
          introTitle: 'Suburban Residential Loan',
          introContent: '位于郊区的住宅抵押项目，稳定入住率与长期租约。',
          metrics: {
            currentElaraPrice: 'A$0.98',
            collateralPropertyValue: 'A$980,000',
            rentalIncome: 'A$3,600 / month',
            targetLoanYield: '6.9% p.a.'
          }
        },
        YYD: {
          code: 'YYD',
          name: 'YYD Property Loan',
          introTitle: 'CBD Apartment Mortgage',
          introContent: '坐落 CBD 的公寓型抵押贷款，租赁活跃，流动性较好。',
          metrics: {
            currentElaraPrice: 'A$1.05',
            collateralPropertyValue: 'A$1,650,000',
            rentalIncome: 'A$5,700 / month',
            targetLoanYield: '6.1% p.a.'
          }
        }
      }
      const product = products[code]
      // 将产品对象序列化到 sessionStorage 以便详情页直接从路由恢复
      try { sessionStorage.setItem('lastProduct', JSON.stringify(product)) } catch(e) {}
      this.$router.push({ name: 'detail', params: { code } })
    }
  }
}
</script>

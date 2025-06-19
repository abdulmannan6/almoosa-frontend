<template>
    <div class="main">
       <div class="back-navigation" @click="goBack()">
                <div class="arrow-icon">
                    <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
                </div>
                <div class="navigation-text">
                    <span>{{ $t('back') }}</span>
                </div>
            </div>
             <div class="return-policy">
    <p>Products can be returned or exchanged within 3 days of sale.<br>
      To return a product, please visit your local Dvago pharmacy. Pharmacy locations can be found in our store locator.<br>
      Original receipt is mandatory for returns, exchanges and any complaints you may have.<br>
      To be eligible for a return, your item must be unused and in the same condition that you received it. It must also be in the original packaging.<br>
      Refrigerated Items, Loose Tablets or Capsules, Inhalers, Sprays, Appliances, Test Strips, Baby Care, Surgical, Dermatology Products and Baby Milk and Imported medicines/items are neither returnable nor exchangeable.<br>
      Dvago Pharmacy is not responsible for any side effects or reaction of medicine.<br>
      This return and exchange policy is equally applicable on online shopping as well.
    </p>

    <h4>Return Eligibility</h4>
    <ul>
      <li>Returns are only accepted for damaged, defective, or incorrect items.</li>
      <li>Items must be unopened, unused, and in their original packaging.</li>
      <li>Return requests must be made within 7 days of receiving your order.</li>
    </ul>

    <h4>Non-Returnable Items</h4>
    <p>Due to hygiene and safety regulations, the following cannot be returned:</p>
    <ul>
      <li>Medicines or supplements</li>
      <li>Personal care and hygiene products</li>
      <li>Temperature-sensitive or perishable items</li>
    </ul>

    <h4>Refund Process</h4>
    <ul>
      <li>Once your return is received and inspected, we’ll notify you of the approval.</li>
      <li>Approved refunds will be processed to your original payment method within 7–10 business days.</li>
    </ul>
  </div>
    </div>
 
</template>

<script>
export default {
  name: 'ReturnPolicy',
  data(){
    return{

    }
  },
  methods:{
    goBack() {
      this.$router.go(-1);
    }
  }
}
</script>

<style lang="scss" scoped>
.main{
        max-width: 950px;
    margin: auto;
        .back-navigation {
            display: flex;
            gap: 1em;
            align-items: center;
            cursor: pointer;

            .navigation-text {
                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: var(--theme-default);
                }
            }

            .arrow-icon {
                padding-top: .4em;
            }
        }
    .return-policy {
  padding: 20px;
  max-width: 800px;
  margin: auto;
  color: #000;
    font-weight: 400;
    font-size: 14px;
  line-height: 1.6;

  h4 {
    font-weight: 400;
    font-size: 20px;
    color: #000000;
  }

  ul {
    list-style-type: disc;
    padding-left: 20px;
    font-size: 14px;
    margin: 10px 0;

    li {
      margin-bottom: 8px;
          font-weight: 400;
        font-size: 14px;

    }
  }

  p {
    margin-bottom: 12px;
        font-weight: 400;
        font-size: 14px;
  }
}

}

</style>

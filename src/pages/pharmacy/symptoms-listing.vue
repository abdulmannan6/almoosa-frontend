<template>
    <div class="symtpoms-listing-main">
        <div class="symtpoms-listing-header">
            <div class="heading">
                <span>{{ $t('symptoms.symptom') }}</span>
            </div>
        </div>
        <div class="symptoms-section">
            <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('symptoms.symptom') }}
                    </span>
                </div>
            </div>
            <div class="symptoms-wrapper">
                <div class="particular-symptom" v-for="(symptom,index) of symptoms" :key="index" @click="goToSymptomProducts(symptom.title)">
                    <div class="symptom-title">
                        <span>{{symptom.title}}</span>
                    </div>
                    <div class="arrow-icon">
                        <img src="../../assets/images/pharmacy/down-arrow.svg" alt="">
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    export default{
        name: 'symptoms-listing',
        data(){
            return{
                symptoms: [
                { title: 'headache' },
                { title: 'asthma' },
                { title: 'Flu' },
                { title: 'Allergies' },
                { title: 'Dry Eyes' },
                { title: 'Insomnia' },
                { title: 'Muscle & Joint Pain' },
            ],
            }
        },
        methods: {
            goToSymptomProducts(title){
                this.$router.push({ name: 'Categorized Products', query: { title } })
            }
        }
    }
</script>
<style lang="scss" scoped>
    .symtpoms-listing-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .symtpoms-listing-header {
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: var(--theme-default);
        border-radius: 10px;
        padding: 0 2em;

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }
}

.symptoms-section{
    width: 100%;
        display: flex;
        flex-direction: column;
        gap: 2em;

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            .header-left {
                span {
                    font-size: 20px;
                    color: #1E445C;
                    font-weight: 600;
                }
            }
        }

        .symptoms-wrapper{
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 1em;
            @media screen and (max-width:400px){
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));

                        }
            .particular-symptom{
                border: 2px solid var(--theme-default);
                border-radius: 15px;
                height: 60px;
                padding: 0 1em;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;

                .symptom-title{
                    span{
                        color: var(--theme-default);
                        text-transform: uppercase;
                        font-size: 16px;
                        font-weight: 400;
                    }
                }

                .arrow-icon{
                    padding-bottom: .5em;
                    img{
                        rotate: 270deg;
                    }
                }
            }
        }
}
</style>
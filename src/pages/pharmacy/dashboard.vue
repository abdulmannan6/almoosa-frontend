<template>
    <!-- <div class="pharmacy-dashboard-main">
        <div class="sections-wrapper">
            <div class="section brands-section">
        <div class="section-header">
            <div class="header-left">
                <span>
                {{$t('brands')}}
            </span>
            </div>
            <div class="header-right">
                <span class="view-all">
                    {{$t('view-all')}}
                </span>
            </div>
        </div>
        <div class="brands-wrapper"></div>
    </div>
        </div>
    </div> -->
</template>

<script>
    export default{
        name: 'pharmacy-dashboard',
    }
</script>

<style lang="scss" scoped>
    .pharmacy-dashboard-main{
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 2em;

        .sections-wrapper{
            width: 100%;
            .section{
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            .section-header{
                width: 100%;
                display: flex;
                justify-content: space-between;
                align-items: center;

                .header-left{
                    .heading span{
                        font-size: 20px;
                        color: #1E445C;
                        font-weight: 600;
                    }
                }

                .header-right{
                    .view-all{
                        font-size: 16px;
                        font-weight: 400;
                        color: #56B654;
                    }
                }
            }
        }
        }
    }
</style>
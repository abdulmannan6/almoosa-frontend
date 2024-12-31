<template>
    <div class="user-register-main">
         <div class="heading">
            <span>Welcome to </span>
            <h2>AlMoosa Specialist Hospital!</h2>
         </div> 

       <div class="instruction-line">
        <p>To create your account, enter the required details.</p>
       </div>

    <form action="">
        <div class="form">
            <div class="form-fields">
       <img src="../../assets/images/login/name.png" alt="">
       <input type="text" placeholder="Enter Name">
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/identity.png" alt="">
       <input type="text" placeholder="Enter Identity">
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/email.png" alt="">
       <input type="text" placeholder="Enter Email">
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/phone.png" alt="">
       <input type="text" placeholder="Enter Number">
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/gender.png" alt="">
       <!-- <input type="text" placeholder="Select Gender"> -->

       <select >
    <option value="volvo" selected style="color: gray;">Select Gender</option>
    <option value="saab">Male</option>
    <option value="opel">Female</option>
  </select>
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/age.png" alt="">
       <input type="number" placeholder="Select Age">
     </div>
     <div class="form-fields">
       <img src="../../assets/images/login/password.png" alt="">
       <input type="text" placeholder="Enter Password">
     </div>

        </div>
    
    <div class="submit">
        <button>Register</button>
    </div>

    </form>

    <div class="already-account">
        <p class="para">Already have an account? <span>Login here</span> </p>
    </div>



    </div>
</template>



<style lang="scss">
    .user-register-main{
        width: 100%;
        padding: 60px;
     .heading{
        padding-top: 6rem;
        span{
            font-size: 25px;
            font-weight: 400;
            color: #6AB654;
        }
        h2{
        font-size: 42px;
        font-weight: 400;
        color: #6AB654;

        }
     }
     .instruction-line{
        p{  color: black;
            font-size: 21px;
            font-weight: 400;
        }
     }
     form{
        .form{
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(308px, 1fr));
        gap: 1.5em;
        color: var(--lightgray-medium);
        font-size: 15px;
        font-weight: 400;
        @media screen and (max-width: 450px){
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        }
        .form-fields{
            display: flex;
            align-items: center;
            gap: 10px;
            border: none;
            border-radius: 30px;
            background-color: #EFF4FF;
            padding: 10px;
            margin-bottom: 1rem;
            padding-left: 20px;
            img{
                width: 24px;
                height: 20px;
            }
            input{
                width: 100%;
            background-color: #EFF4FF;
             border: none;
             outline: none;
             height: 30px;
            }
            select{
                width: 100%;
            background-color: #EFF4FF;
             border: none;
             outline: none;
             height: 30px; 
            }
        }



       
     }
     .submit{
            width: 100%;
            margin-top: 2rem;
            button{
                background-color: #1E445C;
                color: white;
                border: none;
                border-radius: 7px;
                width: 100%;
                padding: 10px;
                cursor: pointer;
                font-size: 18px;
                font-weight: 400;
            }
        }

     }

  
     .already-account{
            text-align: center;
            color: #8696B8;

            .para{
                font-size: 18px;
                font-weight: 400;
                span{
                    color: #0F425E;
                    cursor: pointer;
                    font-weight: 500;
                    font-size: 20px;
                }
            }
        }
 


    }
</style>

<script>
export default {
    name: 'user-register',
    data() {
        return {
            loginOptions: [
                {
                    text: "male",
                    placeholder: "enterLoginId",
                    autofill: "saudi",
                },
                {
                    text: "female",
                    placeholder: "enterLoginId",
                },
            ],
        }
    }
}
</script>
<template>
  <div class="add-new-insurance-container standard-width page-body-container">
    <back-navigation
      :title="$t('insurance.addNewInsurance')"
      backLink="Medical Insurance List"
    />
    <div class="row mt-3">
      <div class="col-md-6">
        <b-input-group class="custom-login-input-groups">
          <b-form-input
            v-model="registerForm.companyName"
            :state="registerFormState.companyName"
            :placeholder="$t('insurance.insuranceCompnayName')"
            :formatter="alphabetsOnly"
          ></b-form-input>
        </b-input-group>
      </div>
    </div>
    <div class="row">
      <div class="col-md-6">
        <div class="custom-login-input-groups hospital-multiselect">
          <multiselect
            v-model="selectedHospital"
            :options="hospitalList"
            track-by="hospital_id"
            label="hospital_name"
            :allowEmpty="false"
            :placeholder="$t('insurance.selectHospital')"
            :selectLabel="$t('selectLabel')"
            :selectedLabel="$t('selectedLabel')"
            :deselectLabel="$t('deselectLabel')"
            @input="hospitalSelected"
          >
            <template slot="placeholder">
              <div class="multiselect__with-icon">
                {{ $t("insurance.selectHospital") }}
              </div>
            </template>
            <template slot="singleLabel" slot-scope="props">
              <div class="multiselect__with-icon">

                {{
                  isArabic
                    ? props.option.hospital_name_ar
                    : props.option.hospital_name
                }}
              </div>
            </template>
            <template slot="option" slot-scope="props">
              {{
                isArabic
                  ? props.option.hospital_name_ar
                  : props.option.hospital_name
              }}
            </template>
          </multiselect>
          <div
            class="custom-state-invalid icon"
            :class="{
              'is-invalid': selectedHospital == null && formSubmitted,
            }"
          ></div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-md-6">
        <div class="custom-login-input-groups file-upload-container">
          <template v-if="fileToUpload.length">
            <div class="re-upload-icon">
              <i class="fa fa-refresh" aria-hidden="true"></i>
            </div>
            <div class="upload-text new">
              {{ $t("insurance.clickToUpload") }}
            </div>
          </template>
          <div class="upload-text text-muted w200 center" v-else>
            {{ $t("insurance.uploadId") }}
          </div>
          <vue-dropzone
            v-if="showUpload"
            @vdropzone-file-added="fileUpload"
            @vdropzone-removed-file="removeFile"
            :options="validationdropzoneOptions"
            ref="fileUpload"
            id="validationdropzone"
            class="dropzone digits custom-file-upload"
          >
          </vue-dropzone>
          <div
            :class="{
              'dropzone is-invalid':
                registerFormState.insurance_card_id == false,
            }"
          ></div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="register-navigation col-md-12">
        <div class="button-group">
          <button class="btn btn-primary" @click="addInsurance">
            {{ $t("insurance.addInsurance") }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { authService, insuranceService } from "../../services";
import { mapGetters } from "vuex";
export default {
  data() {
    return {
      showUpload: true,
      registerForm: {
        companyName: "",
        insurance_card_id: "",
        hospital_id: "",
        hospital_name: "",
        hospital_name_ar: "",
      },
      registerFormState: {
        companyName: null,
        insurance_card_id: null,
        hospital_id: null,
        hospital_name: null,
        hospital_name_ar: null,
      },
      formSubmitted: false,
      validationdropzoneOptions: {
        url: "http://localhost:8080",
        thumbnailWidth: 150,
        acceptedFiles: ["image/jpeg", "image/png"],
        maxFiles: 1,
        dictDefaultMessage: "",
      },
      fileToUpload: [],
      hospitalList: [],
      selectedHospital: null,
    };
  },
  mounted() {
    this.fetchHospitalData();
  },
  computed: {
    ...mapGetters("user", ["getUserInfo"]),
    isArabic() {
      return this.$i18n.locale === "ar";
    },
  },
  methods: {
    hospitalSelected(selected) {
      console.log("Selected hospital:", selected);
    },
    removeFile() {
      if (this.fileToUpload.length > 1) {
        this.fileToUpload.splice(0, 1);
      }
    },
    fileUpload(file) {
      this.fileToUpload.push(file);
      if (this.fileToUpload.length > 1) {
        this.$refs.fileUpload.removeFile(this.fileToUpload[0]);
      }

      authService.uploadId(file).then(
        (res) => {
          if (res.data.status) {
            this.registerForm.insurance_card_id = res.data.data.id;
            this.registerFormState.insurance_card_id =
              this.registerForm.insurance_card_id != null;
            this.successToast(this.$t("insurance.idUploaded"));
          } else {
            this.failureToast(res.data.message);
          }
        },
        (error) => {
          console.error(error);
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    validateForm() {
      let form = this.registerForm;
      this.registerFormState.companyName = form.companyName != "";
      this.registerFormState.insurance_card_id = form.insurance_card_id != "";
      this.registerFormState.hospital_id = this.selectedHospital != null;

      return !Object.values(this.registerFormState).includes(false);
    },
    fetchHospitalData() {
      insuranceService.fetchHospitalsV2().then(
        (response) => {
          if (response.data.status) {
            console.log(response.data.data);
            this.hospitalList = response.data.data.items;
          } else {
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          console.error(error);
          this.failureToast(error.response.data.message);
        }
      );
    },
    addInsurance() {
      this.formSubmitted = true;
      if (!this.validateForm()) {
        return;
      }
      let newInsurance = {
        patient_id: this.getUserInfo.id,
        company_name: this.registerForm.companyName,
        hospital_id: this.selectedHospital.hospital_id,
        hospital_name: this.selectedHospital.hospital_name,
        hospital_name_ar: this.selectedHospital.hospital_name_ar,
      };
      if (this.registerForm.insurance_card_id) {
        newInsurance.insurance_card_id = this.registerForm.insurance_card_id;
      }
      insuranceService.addNewInsurace(newInsurance).then(
        (response) => {
          if (response.data.status) {
            this.resetForm();
            this.successToast(this.$t("insurance.insuranceAdded"));
          } else {
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          console.error(error);
          this.failureToast(error.response.data.message);
        }
      );
    },
    resetForm() {
      this.registerForm = {
        companyName: "",
        insurance_card_id: "",
        hospital_id: "",
        hospital_name: "",
        hospital_name_ar: "",
      };
      this.registerFormState = {
        companyName: null,
        insurance_card_id: null,
        hospital_id: null,
      };
      this.selectedHospital = null;
      this.formSubmitted = false;
      this.fileToUpload = [];
      this.$refs.fileUpload.removeAllFiles();
    },
  },
};
</script>

<style lang="scss" scoped>
.login-form {
  padding-top: 2rem;
}
.heading {
  text-transform: uppercase;
  font-size: 2.938rem;
  color: var(--theme-secondary);
}
.forgot-password {
  font-size: 1.125rem;
}
.register-navigation {
  display: flex;
  margin-top: 3.75rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.sign-up-link {
  text-align: right;
}
.hospital-multiselect {
  z-index: 1;
}
</style>
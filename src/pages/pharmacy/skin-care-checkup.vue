<template>
  <div class="skin-care-checkup-main">
    <div class="checkup-header">
      <div class="heading">
        <span>{{ $t("skinCareCheckup") }}</span>
      </div>
      <div class="subheading">
        <span>{{ $t("skinCareCheckupDescription") }}</span>
      </div>
    </div>

    <div class="checkup-panel">
      <div class="photo-section">
        <div class="preview-box" :class="{ filled: previewUrl }">
          <video
            v-if="cameraActive"
            ref="cameraPreview"
            autoplay
            playsinline
            muted
          ></video>
          <img v-else-if="previewUrl" :src="previewUrl" alt="" />
          <div class="empty-preview" v-else>
            <div class="camera-symbol"></div>
            <span>{{ $t("chooseFacePhoto") }}</span>
          </div>
        </div>

        <input
          ref="galleryInput"
          type="file"
          accept="image/*"
          class="file-input"
          @change="handleImageSelected"
        />

        <div class="photo-actions" v-if="!selectedFile && !cameraActive">
          <button class="primary-action" @click="openCamera">
            {{ $t("takePhoto") }}
          </button>
          <button class="secondary-action" @click="openGalleryInput">
            {{ $t("uploadFromGallery") }}
          </button>
        </div>

        <div class="camera-actions" v-if="cameraActive">
          <button class="primary-action" @click="capturePhoto">
            {{ $t("capturePhoto") }}
          </button>
          <button class="secondary-action" @click="stopCamera">
            {{ $t("cancel") }}
          </button>
        </div>

        <div class="camera-error" v-if="cameraError">
          {{ cameraError }}
        </div>

        <div class="selected-file" v-if="selectedFile">
          <span>{{ selectedFile.name }}</span>
          <button @click="clearSelectedImage">{{ $t("remove") }}</button>
        </div>

        <div class="upload-info-box">
          <div class="info-icon">
            <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
          </div>
          <div class="description w200">
            {{ $t('skinCareCheckupPictureDescription') }}
          </div>
        </div>

        <button
          class="analyze-btn"
          :disabled="!selectedFile || isLoading"
          @click="analyzeSkin"
        >
          {{ isLoading ? $t("scanningSkin") : $t("analyzeSkin") }}
        </button>
      </div>

    </div>

    <div class="analysis-section" v-if="analysisResult">
      <div class="analysis-card">
        <div class="analysis-header">
          <div>
            <div class="analysis-label">{{ $t("primaryObservation") }}</div>
            <div class="analysis-title">
              {{ getLangSpecifiedString(analysisResult.primary_observation_en || analysisResult.primary_observation, analysisResult.primary_observation_ar) || '-' }}
            </div>
          </div>
          <div
            class="severity-pill"
            v-if="getLangSpecifiedString(analysisResult.severity_index_en || analysisResult.severity_index, analysisResult.severity_index_ar)"
          >
            {{ getLangSpecifiedString(analysisResult.severity_index_en || analysisResult.severity_index, analysisResult.severity_index_ar) }}
          </div>
        </div>

        <div
          class="analysis-description"
          v-if="getLangSpecifiedString(analysisResult.clinical_description_en || analysisResult.clinical_description, analysisResult.clinical_description_ar)"
        >
          {{ getLangSpecifiedString(analysisResult.clinical_description_en || analysisResult.clinical_description, analysisResult.clinical_description_ar) }}
        </div>

        <div class="analysis-grid">
          <div
            class="analysis-block"
            v-if="getLangSpecifiedString((analysisResult.differential_diagnosis_en || analysisResult.differential_diagnosis || []).join('|||'), (analysisResult.differential_diagnosis_ar || []).join('|||'))"
          >
            <div class="block-title">{{ $t("possibleSymptoms") }}</div>
            <div class="tag-list">
              <span
                v-for="item of getLangSpecifiedString((analysisResult.differential_diagnosis_en || analysisResult.differential_diagnosis || []).join('|||'), (analysisResult.differential_diagnosis_ar || []).join('|||')).split('|||')"
                :key="item"
              >
                {{ item }}
              </span>
            </div>
          </div>

          <div
            class="analysis-block"
            v-if="getLangSpecifiedString((analysisResult.recommended_medicines_en || analysisResult.recommended_medicines || []).join('|||'), (analysisResult.recommended_medicines_ar || []).join('|||'))"
          >
            <div class="block-title">{{ $t("recommendedMedicines") }}</div>
            <div class="tag-list">
              <span
                v-for="item of getLangSpecifiedString((analysisResult.recommended_medicines_en || analysisResult.recommended_medicines || []).join('|||'), (analysisResult.recommended_medicines_ar || []).join('|||')).split('|||')"
                :key="item"
              >
                {{ item }}
              </span>
            </div>
          </div>

          <div
            class="analysis-block"
            v-if="getLangSpecifiedString((analysisResult.unavailable_generic_names_en || analysisResult.unavailable_generic_names || []).join('|||'), (analysisResult.unavailable_generic_names_ar || []).join('|||'))"
          >
            <div class="block-title">{{ $t("unavailableSuggestedMedicines") }}</div>
            <div class="tag-list">
              <span
                v-for="item of getLangSpecifiedString((analysisResult.unavailable_generic_names_en || analysisResult.unavailable_generic_names || []).join('|||'), (analysisResult.unavailable_generic_names_ar || []).join('|||')).split('|||')"
                :key="item"
              >
                {{ item }}
              </span>
            </div>
          </div>
        </div>

        <div class="confidence-row" v-if="analysisResult.confidence_score">
          <span>{{ $t("confidenceScore") }}</span>
          <strong>{{ analysisResult.confidence_score }}%</strong>
        </div>

        <div
          class="unavailable-message"
          v-if="getLangSpecifiedString(analysisResult.UNAVAILABLE_PRODUCTS_MESSAGE_EN, analysisResult.UNAVAILABLE_PRODUCTS_MESSAGE_AR)"
        >
          {{ getLangSpecifiedString(analysisResult.UNAVAILABLE_PRODUCTS_MESSAGE_EN, analysisResult.UNAVAILABLE_PRODUCTS_MESSAGE_AR) }}
        </div>

        <div
          class="disclaimer-message"
          v-if="getLangSpecifiedString(analysisResult.DISCLAIMER_EN, analysisResult.DISCLAIMER_AR)"
        >
          {{ getLangSpecifiedString(analysisResult.DISCLAIMER_EN, analysisResult.DISCLAIMER_AR) }}
        </div>
      </div>
    </div>

    <div class="section product-section" v-if="products.length">
      <div class="section-header">
        <div class="header-left">
          <span>{{ $t("recommendedProducts") }}</span>
        </div>
      </div>

      <div class="products-wrapper" :class="{ short: products.length < 6 }" v-if="products.length">
        <div class="particular-product" v-for="product of products" :key="product.PRODUCT_ID || product.ID">
          <ProductCard :product="product" />
        </div>
      </div>

      <div class="data-not-found" v-if="!isLoading && hasAnalyzed && !products.length">
        <div class="message">
          <h3>{{ $t("noSkinRecommendations") }}</h3>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ProductCard from '../../components/pharmacy/product-card.vue';
import { EPharmacyService } from '../../services';
import { mapActions, mapGetters } from 'vuex';

export default {
  name: 'skin-care-checkup',
  components: {
    ProductCard
  },
  data() {
    return {
      selectedFile: null,
      previewUrl: '',
      products: [],
      isLoading: false,
      hasAnalyzed: false,
      cameraActive: false,
      cameraStream: null,
      cameraError: '',
      analysisResult: null,
    }
  },
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      vm.initializeSkinCheckup(from.name);
    });
  },
  beforeDestroy() {
    this.stopCamera();
    this.revokePreviewUrl();
  },
  methods: {
    ...mapActions('pharmacy', ['setSkinCheckupData', 'clearSkinCheckupData']),
    initializeSkinCheckup(previousRouteName) {
      if (previousRouteName !== 'Product Detail') {
        this.clearSkinCheckupData();
        return;
      }

      const savedData = this.skinCheckupData;
      this.selectedFile = savedData.selectedFile;
      this.analysisResult = savedData.analysisResult;
      this.products = savedData.products || [];
      this.hasAnalyzed = savedData.hasAnalyzed;

      if (this.selectedFile) {
        this.previewUrl = URL.createObjectURL(this.selectedFile);
      }
    },
    persistSkinCheckupData() {
      this.setSkinCheckupData({
        selectedFile: this.selectedFile,
        analysisResult: this.analysisResult,
        products: this.products,
        hasAnalyzed: this.hasAnalyzed,
      });
    },
    openCamera() {
      this.cameraError = '';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.cameraError = this.$t("cameraUnavailable");
        return;
      }

      this.stopCamera();
      navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user'
        },
        audio: false
      }).then((stream) => {
        this.cameraStream = stream;
        this.cameraActive = true;
        this.$nextTick(() => {
          if (this.$refs.cameraPreview) {
            this.$refs.cameraPreview.srcObject = stream;
          }
        });
      }).catch(() => {
        this.cameraError = this.$t("cameraPermissionDenied");
      });
    },
    stopCamera() {
      if (this.cameraStream) {
        this.cameraStream.getTracks().forEach((track) => track.stop());
      }
      this.cameraStream = null;
      this.cameraActive = false;
    },
    capturePhoto() {
      const video = this.$refs.cameraPreview;
      if (!video) return;

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], `skin-checkup-${Date.now()}.jpg`, { type: 'image/jpeg' });
        this.setSelectedImage(file);
        this.stopCamera();
      }, 'image/jpeg', 0.92);
    },
    openGalleryInput() {
      this.stopCamera();
      this.$refs.galleryInput.click();
    },
    handleImageSelected(event) {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (!file) return;

      this.setSelectedImage(file);
    },
    setSelectedImage(file) {
      this.revokePreviewUrl();
      this.selectedFile = file;
      this.previewUrl = URL.createObjectURL(file);
      this.hasAnalyzed = false;
      this.products = [];
      this.analysisResult = null;
      this.cameraError = '';
      this.persistSkinCheckupData();
    },
    clearSelectedImage() {
      this.stopCamera();
      this.revokePreviewUrl();
      this.selectedFile = null;
      this.hasAnalyzed = false;
      this.products = [];
      this.analysisResult = null;
      this.clearSkinCheckupData();
    },
    revokePreviewUrl() {
      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
      }
      this.previewUrl = '';
    },
    analyzeSkin() {
      if (!this.selectedFile || this.isLoading) return;
      this.hasAnalyzed = true;
      this.persistSkinCheckupData();
      this.analyzeSkinByImage(false);
    },
    analyzeSkinByImage() {
      this.isLoading = true;
      const formData = new FormData();
      formData.append('image', this.selectedFile);

      EPharmacyService.analyzeSkinByImage(formData)
        .then((resp) => {
          const { status = false, data: analysis = {} } = resp.data || {};
          if (status) {
            console.log(analysis, 'analysis');
            if(analysis.ai_error){
              this.failureToast(analysis.ai_raw_response)
            }else{
              this.analysisResult = analysis;
              this.products = analysis.available_products;
              this.persistSkinCheckupData();
            }
          }
        })
        .catch(() => {
          this.products = [];
          this.persistSkinCheckupData();
        })
        .finally(() => {
          this.isLoading = false;
        });
    }
  },
  computed: {
    ...mapGetters('pharmacy', ['skinCheckupData'])
  }
}
</script>

<style lang="scss" scoped>
.skin-care-checkup-main {
  width: var(--standard-width) !important;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2em;
  padding-block-start: 1em;

  .upload-info-box {
    display: flex;
    gap: 1em;
    align-items: center;
    padding: 0.8em 1em;
    background: rgba(106, 182, 84, 0.2);
    border: 1px solid var(--theme-default);
    border-radius: 10px;

    .info-icon {
      width: 20px;
      height: 20px;
      flex: 0 0 20px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }

    .description {
      font-size: 16px;
      font-weight: 400;
      line-height: 1.45;
      color: #1c1c27;
    }
  }

  .checkup-header {
    width: 100%;
    min-height: 90px;
    display: flex;
    justify-content: center;
    flex-direction: column;
    gap: 0.5em;
    background: var(--theme-default);
    border-radius: 10px;
    padding: 1.2em 2em;

    .heading span {
      color: white;
      font-size: 24px;
      font-weight: 600;
      text-transform: capitalize;
    }

    .subheading span {
      color: white;
      font-size: 14px;
      font-weight: 400;
      opacity: 0.9;
    }
  }

  .checkup-panel {
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .photo-section {
    width: 100%;
    max-width: 525px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: white;
    padding: 1em;
    display: flex;
    flex-direction: column;
    gap: 1em;
  }

  .preview-box {
    width: 100%;
    aspect-ratio: 4 / 3;
    border: 1px dashed #b7c6d0;
    border-radius: 8px;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;

    &.filled {
      border-style: solid;
      background: white;
    }

    video,
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .empty-preview {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.8em;
      color: #1e445c;
      font-size: 14px;
      font-weight: 500;
      text-align: center;
      padding: 1em;
    }

    .camera-symbol {
      width: 54px;
      height: 40px;
      border: 3px solid #6ab654;
      border-radius: 8px;
      position: relative;

      &::before {
        content: "";
        width: 18px;
        height: 18px;
        border: 3px solid #6ab654;
        border-radius: 50%;
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
      }

      &::after {
        content: "";
        width: 18px;
        height: 7px;
        background: #6ab654;
        border-radius: 4px 4px 0 0;
        position: absolute;
        top: -9px;
        left: 8px;
      }
    }
  }

  .file-input {
    display: none;
  }

  .photo-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8em;

    @media screen and (max-width: 440px) {
      grid-template-columns: 1fr;
    }
  }

  .camera-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8em;
  }

  .camera-error {
    color: #db2d2d;
    font-size: 13px;
    line-height: 1.4;
  }

  button {
    height: 42px;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }

  .primary-action,
  .analyze-btn {
    color: white;
    background: #6ab654;
    border: 1px solid #6ab654;
  }

  .secondary-action {
    color: #6ab654;
    background: white;
    border: 1px solid #6ab654;
  }

  .analyze-btn {
    width: 100%;

    &:disabled {
      cursor: no-drop;
      opacity: 0.55;
    }
  }

  .selected-file {
    min-height: 34px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1em;
    padding: 0.5em 0.75em;
    border-radius: 6px;
    background: #f1f7ef;
    color: #1e445c;
    font-size: 13px;

    span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    button {
      height: auto;
      padding: 0;
      border: 0;
      background: transparent;
      color: #db2d2d;
      font-size: 13px;
    }
  }

  .analysis-section {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .analysis-card {
    width: 100%;
    max-width: 900px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: white;
    padding: 1.2em;
    display: flex;
    flex-direction: column;
    gap: 1em;
  }

  .analysis-header {
    display: flex;
    justify-content: space-between;
    gap: 1em;
    align-items: flex-start;
  }

  .analysis-label,
  .block-title,
  .confidence-row span {
    color: #64748b;
    font-size: 13px;
    font-weight: 500;
  }

  .analysis-title {
    color: #1e445c;
    font-size: 22px;
    font-weight: 700;
    margin-top: 0.2em;
  }

  .severity-pill {
    color: white;
    background: #6ab654;
    border-radius: 100px;
    padding: 0.4em 1em;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }

  .analysis-description {
    color: #1e445c;
    font-size: 14px;
    line-height: 1.6;
  }

  .analysis-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1em;

    @media screen and (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }

  .analysis-block {
    border-radius: 8px;
    background: #f8fafc;
    padding: 1em;
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
    margin-top: 0.75em;

    span {
      color: #1e445c;
      background: #f1f7ef;
      border: 1px solid #cde8c4;
      border-radius: 100px;
      padding: 0.35em 0.8em;
      font-size: 13px;
      font-weight: 500;
    }
  }

  .confidence-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #e2e8f0;
    padding-top: 1em;

    strong {
      color: #1e445c;
      font-size: 18px;
    }
  }

  .unavailable-message,
  .disclaimer-message {
    border-radius: 8px;
    padding: 0.85em 1em;
    font-size: 13px;
    line-height: 1.5;
  }

  .unavailable-message {
    color: #8a5a00;
    background: #fff7df;
  }

  .disclaimer-message {
    color: #64748b;
    background: #f8fafc;
  }

  .product-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .section-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        span {
          font-size: 20px;
          color: #1e445c;
          font-weight: 600;
        }
      }
    }

    .products-wrapper {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1em;

      @media screen and(max-width:447px) {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
      }

      &.short {
        display: flex;
        gap: 1em;
        flex-wrap: wrap;
      }
    }
  }

  .load-more-btn {
    width: 100%;
    display: flex;
    justify-content: center;
    margin-top: 1em;

    button {
      width: 120px;
      height: 45px;
      background: transparent;
      color: #6ab654;
      border: 1px solid #6ab654;
      border-radius: 4px;
    }
  }

  .loader-section {
    width: 100%;
    display: flex;
    justify-content: center;
    padding-top: 1em;

    .loader {
      width: 40px;
      height: 40px;
      border: 5px solid #6ab654;
      border-bottom-color: transparent;
      border-radius: 50%;
      display: inline-block;
      box-sizing: border-box;
      animation: rotation 1s linear infinite;
    }

    @keyframes rotation {
      0% {
        transform: rotate(0deg);
      }

      100% {
        transform: rotate(360deg);
      }
    }
  }

  .data-not-found {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 180px;
    color: #1e445c;
  }
}
</style>

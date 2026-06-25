<template>
  <main class="send-gift-card-page">
    <div class="back-navigation" @click="navigateBack()">
      <div class="arrow-icon">
        <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="" />
      </div>
      <div class="navigation-text">
        <span>{{ $t('back') }}</span>
      </div>
    </div>

    <h1 class="page-title">{{ $t('send-gift-card') }}</h1>

    <div class="customizer-container">
      <!-- LEFT COLUMN: PREVIEW -->
      <section class="preview-column">
        <div class="card-preview-container">
          <div class="card-outer">
            <!-- Dynamic styling for templates, solid colors, or custom images -->
            <div class="card-inner" :style="cardStyles" :class="cardClasses">
              <!-- Overlay logo always visible on top of backgrounds/colors -->
              <div class="card-overlay-logo">
                <img src="../../assets/images/logo/ash-icon.png" alt="Almoosa Health Group" />
              </div>
            </div>
            
            <button class="choose-design-btn" type="button" @click="openDesignModal">
              {{ $t('choose-design') }}
            </button>
          </div>

          <div class="preview-details">
            <div class="detail-line">
              <span class="label">{{ $t('giftCardAmount') }}</span>
              <span class="value value--amount" v-if="amount">
                <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
                {{ amount }}
              </span>
              <span class="value" v-else>---</span>
              <div class="line-bar"></div>
            </div>
            <div class="detail-line">
              <span class="label">{{ $t('giftCardFrom') }}</span>
              <span class="value">{{ senderName || '---' }}</span>
              <div class="line-bar"></div>
            </div>
            <div class="detail-line">
              <span class="label">{{ $t('giftCardTo') }}</span>
              <span class="value">{{ recipientName || '---' }}</span>
              <div class="line-bar"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- RIGHT COLUMN: FORM FIELDS -->
      <section class="form-column">
        <form class="form-section" @submit.prevent="submitGiftCard">
          <!-- Choose a value -->
          <div class="form-group-block">
            <h3>{{ $t('choose-value') }}</h3>
            <label class="select-amount-label">
              <span class="radio-indicator"></span>
              {{ $t('select-amount') }}
            </label>
            
            <div class="preset-amounts">
              <button 
                type="button" 
                v-for="item in presets" 
                :key="item.ID" 
                class="amount-pill" 
                :class="{ active: selectedPriceId === item.ID }" 
                @click="selectPreset(item)"
              >
                {{ item.PRICE }}
              </button>
            </div>
            
            <div class="custom-amount-wrapper">
              <label for="custom-amount-input">{{ $t('or-enter-amount') }}</label>
              <input 
                id="custom-amount-input" 
                type="number" 
                v-model.number="customAmount" 
                @input="onCustomAmountInput" 
                :placeholder="$t('giftCardEnterCustomAmount')"
                min="50" 
                max="5000"
              />
              <span class="validation-error" v-if="customAmountError">{{ $t(customAmountError) }}</span>
            </div>
          </div>

          <!-- Sender info -->
          <div class="form-group-block">
            <h3>{{ $t('sender-info') }}</h3>
            <div class="input-row">
              <div class="input-field-wrap">
                <input 
                  type="text" 
                  v-model="senderName" 
                  :placeholder="$t('giftCardEnterName')" 
                  :class="{ 'is-invalid': errors.senderName }"
                  required
                />
                <span class="validation-error" v-if="errors.senderName">{{ $t('field-required') }}</span>
              </div>
              
              <div class="phone-input-group">
                <div class="country-code">
                  <span class="flag">🇸🇦</span>
                  <span>966</span>
                  <span class="chevron-down">▼</span>
                </div>
                <input 
                  type="tel" 
                  v-model="senderPhone" 
                  :placeholder="$t('giftCardPhoneNumber')" 
                  :class="{ 'is-invalid': errors.senderPhone }"
                  required
                />
                <span class="validation-error" v-if="errors.senderPhone">{{ $t('field-required') }}</span>
              </div>
            </div>
            <div class="input-row single">
              <div class="input-field-wrap">
                <input
                  type="email"
                  v-model="senderEmail"
                  :placeholder="$t('giftCardEnterEmail')"
                  :class="{ 'is-invalid': errors.senderEmail }"
                  required
                />
                <span class="validation-error" v-if="errors.senderEmail">{{ $t('field-required') }}</span>
              </div>
            </div>
          </div>

          <!-- Recipients info -->
          <div class="form-group-block">
            <h3>{{ $t('recipients-info') }}</h3>
            <div class="input-row">
              <div class="input-field-wrap">
                <input 
                  type="text" 
                  v-model="recipientName" 
                  :placeholder="$t('giftCardEnterName')" 
                  :class="{ 'is-invalid': errors.recipientName }"
                  required
                />
                <span class="validation-error" v-if="errors.recipientName">{{ $t('field-required') }}</span>
              </div>
              
              <div class="phone-input-group">
                <div class="country-code">
                  <span class="flag">🇸🇦</span>
                  <span>966</span>
                  <span class="chevron-down">▼</span>
                </div>
                <input 
                  type="tel" 
                  v-model="recipientPhone" 
                  :placeholder="$t('giftCardPhoneNumber')" 
                  :class="{ 'is-invalid': errors.recipientPhone }"
                  required
                />
                <span class="validation-error" v-if="errors.recipientPhone">{{ $t('field-required') }}</span>
              </div>
            </div>
          </div>

          <!-- Add a personal message -->
          <div class="form-group-block">
            <h3>{{ $t('add-personal-message') }}</h3>
            <textarea 
              v-model="personalMessage" 
              :placeholder="$t('giftCardEnterMessage')" 
              maxlength="255"
              required
            ></textarea>
            <div class="char-count">{{ 255 - personalMessage.length }} characters remain</div>
          </div>

          <!-- Delivery date -->
          <div class="form-group-block">
            <h3>{{ $t('delivery-date') }}</h3>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="now" v-model="deliveryMode" />
                <span class="radio-text">{{ $t('send-egift-now') }}</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="future" v-model="deliveryMode" />
                <span class="radio-text">{{ $t('send-egift-future') }}</span>
              </label>
            </div>
            
            <div class="datepicker-container" v-if="deliveryMode === 'future'">
              <ash-datepicker 
                v-model="deliveryDate" 
                placeholder="Select date" 
                disableDate="forward"
              />
              <span class="validation-error" v-if="errors.deliveryDate">{{ $t('field-required') }}</span>
            </div>
            <div class="delivery-time-slots" v-if="deliveryMode === 'future' && deliveryDate">
              <button
                type="button"
                v-for="slot in deliveryTimeSlots"
                :key="slot.value"
                class="delivery-time-slot"
                :class="{ active: deliveryTime === slot.value }"
                @click="deliveryTime = slot.value"
              >
                {{ slot.label }}
              </button>
            </div>
            <span class="validation-error" v-if="errors.deliveryTime">{{ $t('field-required') }}</span>
          </div>

          <!-- Submit Button -->
          <div class="action-footer">
            <button class="send-gift-card-btn" type="submit">
              {{ $t('checkout') }}
            </button>
          </div>
        </form>
      </section>
    </div>

    <!-- DESIGN CUSTOMIZATION MODAL DIALOG -->
    <transition name="fade">
      <div class="custom-modal-overlay" v-if="isDesignModalOpen" @click.self="closeDesignModal">
        <div class="custom-modal-container">
          <button class="modal-close-btn" type="button" @click="closeDesignModal">×</button>
          
          <div class="modal-body-layout">
            <!-- Left side: Image Upload -->
            <div class="modal-upload-side">
              <div 
                class="upload-drag-zone" 
                @dragover.prevent="isDragging = true" 
                @dragleave="isDragging = false"
                @drop.prevent="onImageDropped"
                :class="{ 'is-dragging': isDragging }"
                @click="triggerFileInput"
              >
                <input type="file" ref="fileInput" accept="image/*" @change="onFileSelected" style="display: none" />
                
                <div class="upload-placeholder" v-if="!tempUploadedImage">
                  <span class="upload-icon-box">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="17 8 12 3 7 8"></polyline>
                      <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                  </span>
                  <p>{{ $t('drag-drop-image') }}</p>
                </div>
                
                <div class="upload-preview" v-else>
                  <img :src="tempUploadedImage" alt="Custom Card Background" />
                </div>
              </div>
              
              <button class="upload-btn" type="button" @click="triggerFileInput">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                {{ $t('upload-image') }}
              </button>
            </div>

            <!-- Right side: Selection Customizer -->
            <div class="modal-options-side">
              <!-- Select background templates -->
              <div class="option-section">
                <h3>{{ $t('select-background') }}</h3>
                <div class="templates-grid">
                  <div 
                    class="template-box" 
                    v-for="item in imageTemplates" 
                    :key="item.ID" 
                    :class="{ active: tempSelectedTemplate && tempSelectedTemplate.ID === item.ID }" 
                    @click="selectTemplate(item)"
                    :style="item.IMAGE ? { backgroundImage: 'url(' + getTemplateImageUrl(item) + ')', backgroundSize: 'cover', backgroundPosition: 'center' } : {}"
                  >
                    <div class="template-title-overlay">{{ item.TEMPLATE_NAME }}</div>
                  </div>
                </div>
              </div>

              <!-- Select solid colors -->
              <div class="option-section">
                <h3>{{ $t('select-color') }}</h3>
                <div class="color-slider-wrapper">
                  <button class="arrow-btn" type="button" @click="scrollColors('left')">
                    <img src="../../assets/images/pharmacy/left-primary-circle-arrow.svg" alt="Prev" />
                  </button>
                  <div class="colors-dots-container" ref="colorsContainer">
                    <div 
                      class="color-dot" 
                      v-for="color in colorTemplates" 
                      :key="color.ID"
                      :style="{ background: color.COLOR }"
                      :class="{ active: tempSelectedColor && tempSelectedColor.ID === color.ID }"
                      @click="selectColor(color)"
                    >
                    </div>
                  </div>
                  <button class="arrow-btn" type="button" @click="scrollColors('right')">
                    <img src="../../assets/images/pharmacy/right-primary-circle-arrow.svg" alt="Next" />
                  </button>
                </div>
              </div>

              <div class="notice-info">
                <span class="info-icon">ℹ</span>
                <p>{{ $t('changes-note') }}</p>
              </div>
            </div>
          </div>

          <div class="modal-footer-save">
            <button class="modal-save-btn" type="button" @click="saveDesignChoices">
              {{ $t('save') }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </main>
</template>

<script>
import { ROUTE_NAMES } from '../../constants/epharmacy';
import { EPharmacyService } from '../../services/e-pharmacy.service';

export default {
  name: 'send-gift-card',
  data() {
    return {
      presets: [],
      selectedPriceId: null,
      amount: null,
      customAmount: null,
      customAmountError: '',
      
      senderName: '',
      senderPhone: '',
      senderEmail: '',
      
      recipientName: '',
      recipientPhone: '',
      
      personalMessage: '',
      deliveryMode: 'now',
      deliveryDate: '',
      deliveryTime: '',
      deliveryTimeSlots: [
        { label: '09:00 AM', value: '09:00' },
        { label: '10:00 AM', value: '10:00' },
        { label: '11:00 AM', value: '11:00' },
        { label: '12:00 PM', value: '12:00' },
        { label: '01:00 PM', value: '13:00' },
        { label: '02:00 PM', value: '14:00' },
        { label: '03:00 PM', value: '15:00' },
        { label: '04:00 PM', value: '16:00' },
        { label: '05:00 PM', value: '17:00' },
      ],
      
      baseGiftCard: null,
      
      // Design Customizations
      selectedTemplate: null,
      selectedColor: null,
      uploadedImage: null,
      uploadedImageFile: null,
      
      // Modal Temp Selections
      isDesignModalOpen: false,
      isDragging: false,
      tempSelectedTemplate: null,
      tempSelectedColor: null,
      tempUploadedImage: null,
      tempUploadedImageFile: null,
      
      errors: {
        senderName: false,
        senderPhone: false,
        senderEmail: false,
        recipientName: false,
        recipientPhone: false,
        deliveryDate: false,
        deliveryTime: false,
      },
      
      imageTemplates: [],
      colorTemplates: [],
    };
  },
  computed: {
    cardStyles() {
      if (this.uploadedImage) {
        return {
          backgroundImage: 'url(' + this.uploadedImage + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      if (this.selectedColor) {
        return {
          background: this.selectedColor.COLOR,
        };
      }
      if (this.selectedTemplate) {
        return {
          backgroundImage: 'url(' + this.getTemplateImageUrl(this.selectedTemplate) + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      if (this.baseGiftCard && this.baseGiftCard.BANNER_IMAGE) {
        return {
          backgroundImage: 'url(' + this.getPharmacyImageUrl(this.baseGiftCard.BANNER_IMAGE) + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      return { background: 'linear-gradient(135deg, #1b4d22 0%, #0c2b11 100%)' };
    },
    cardClasses() {
      return {
        'card-has-template': !!this.selectedTemplate,
        'card-has-color': !!this.selectedColor,
        'card-has-image': !!this.uploadedImage,
      };
    }
  },
  mounted() {
    // this.fetchBaseGiftCard();
    this.fetchCardTemplates();
    this.fetchGiftCardPrices();
  },
  methods: {
    // fetchBaseGiftCard() {
    //   EPharmacyService.getGiftCards().then((resp) => {
    //     const { status, data } = resp.data;
    //     if (status && data.items && data.items.length > 0) {
    //       this.baseGiftCard = data.items[0];
    //     }
    //   });
    // },
    fetchGiftCardPrices() {
      EPharmacyService.getGiftCardPrices().then((resp) => {
        const { status, data } = resp.data;
        if (status && data) {
          let items = [];
          if (Array.isArray(data)) {
            items = data;
          } else if (data.items && Array.isArray(data.items)) {
            items = data.items;
          } else if (Array.isArray(data.data)) {
            items = data.data;
          }
          
          if (items.length > 0) {
            const formatted = items.map(item => {
              if (item && typeof item === 'object') {
                const id = item.ID || item.id;
                const price = item.PRICE || item.price || item.VALUE || item.value || item.AMOUNT || item.amount;
                if (id !== undefined && price !== undefined) {
                  return { ID: id, PRICE: parseFloat(price) };
                }
              }
              return null;
            }).filter(item => item !== null && !isNaN(item.PRICE));
            
            if (formatted.length > 0) {
              this.presets = formatted;
              if (!this.customAmount) {
                this.selectedPriceId = this.presets[0].ID;
                this.amount = this.presets[0].PRICE;
              }
            }
          }
        }
      })
    },
    fetchCardTemplates() {
      EPharmacyService.getCardTemplates().then((resp) => {
        const { status, data } = resp.data;
        if (status && data && data.items && data.items.length > 0) {
          this.imageTemplates = data.items.filter(item => (item.TYPE || '').toLowerCase() === 'image');
          this.colorTemplates = data.items.filter(item => (item.TYPE || '').toLowerCase() === 'color');
        }
      })
    },
    getTemplateImageUrl(template) {
      const image = template && template.IMAGE ? template.IMAGE : '';
      if (!image || image.indexOf('http') === 0 || image.indexOf('data:') === 0) return image;
      return this.getPharmacyImageUrl(image);
    },
    selectPreset(item) {
      this.selectedPriceId = item.ID;
      this.amount = item.PRICE;
      this.customAmount = null;
      this.customAmountError = '';
    },
    onCustomAmountInput() {
      const val = this.customAmount;
      this.amount = val;
      const matchingPreset = this.presets.find(item => +item.PRICE === +val);
      this.selectedPriceId = matchingPreset ? matchingPreset.ID : null;
      this.customAmountError = '';
    },    
    openDesignModal() {
      this.tempSelectedTemplate = this.selectedTemplate;
      this.tempSelectedColor = this.selectedColor;
      this.tempUploadedImage = this.uploadedImage;
      this.tempUploadedImageFile = this.uploadedImageFile;
      this.isDesignModalOpen = true;
    },
    closeDesignModal() {
      this.isDesignModalOpen = false;
    },
    selectTemplate(tmpl) {
      this.tempSelectedTemplate = tmpl;
      this.tempSelectedColor = null;
      this.tempUploadedImage = null;
      this.tempUploadedImageFile = null;
    },
    selectColor(col) {
      this.tempSelectedColor = col;
      this.tempSelectedTemplate = null;
      this.tempUploadedImage = null;
      this.tempUploadedImageFile = null;
    },
    scrollColors(direction) {
      const container = this.$refs.colorsContainer;
      if (container) {
        const scrollAmount = direction === 'left' ? -60 : 60;
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    onFileSelected(e) {
      const file = e.target.files[0];
      this.processFile(file);
    },
    onImageDropped(e) {
      this.isDragging = false;
      const file = e.dataTransfer.files[0];
      this.processFile(file);
    },
    processFile(file) {
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          this.tempUploadedImage = event.target.result;
          this.tempUploadedImageFile = file;
          this.tempSelectedTemplate = null;
          this.tempSelectedColor = null;
        };
        reader.readAsDataURL(file);
      }
    },
    saveDesignChoices() {
      this.selectedTemplate = this.tempSelectedTemplate;
      this.selectedColor = this.tempSelectedColor;
      this.uploadedImage = this.tempUploadedImage;
      this.uploadedImageFile = this.tempUploadedImageFile;
      this.closeDesignModal();
    },
    
    validateForm() {
      this.errors.senderName = false;
      this.errors.senderPhone = false;
      this.errors.senderEmail = false;
      this.errors.recipientName = false;
      this.errors.recipientPhone = false;
      this.errors.deliveryDate = this.deliveryMode === 'future' && !this.deliveryDate;
      this.errors.deliveryTime = this.deliveryMode === 'future' && !this.deliveryTime;
      
      if (!this.amount || this.amount < 50 || this.amount > 5000) {
        this.customAmountError = 'giftCardAmountValidation';
        this.warningToast(this.$t('giftCardAmountRequired'));
        return false;
      }
      if (this.errors.deliveryDate) {
        this.warningToast(this.$t('giftCardDeliveryDateRequired'));
        return false;
      }
      if (this.errors.deliveryTime) {
        this.warningToast(this.$t('giftCardDeliveryTimeRequired'));
        return false;
      }
      if (!this.uploadedImage && !this.selectedTemplate && !this.selectedColor) {
        this.warningToast(this.$t('giftCardDesignRequired'));
        return false;
      }
      
      return !Object.values(this.errors).some(x => x);
    },
    getDeliveryDate() {
      const date = this.deliveryMode === 'future' ? new Date(this.deliveryDate) : new Date();

      if (Number.isNaN(date.getTime())) {
        return '';
      }
      if (this.deliveryMode === 'future' && this.deliveryTime) {
        const [hours, minutes] = this.deliveryTime.split(':');
        date.setHours(+hours, +minutes, 0, 0);
      }

      const pad = value => String(value).padStart(2, '0');
      const milliseconds = String(date.getMilliseconds()).padStart(3, '0');

      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${milliseconds}`;
    },
    
    async submitGiftCard() {
      if (!this.validateForm()) {
        this.failureToast(this.$t('giftCardFixValidationErrors'));
        return;
      }

      let generatedDesignImage = '';

      try {
        generatedDesignImage = await this.createGiftCardDesignImage();
      } catch {
        return;
      }

      sessionStorage.setItem('sendGiftCardPayload', JSON.stringify({
        isEGift: true,
        AMOUNT: this.amount,
        SENDER_NAME: this.senderName.trim(),
        SENDER_PHONE_NUMBER: this.senderPhone.trim(),
        SENDER_EMAIL: this.senderEmail.trim(),
        RECIPIENT_NAME: this.recipientName.trim(),
        RECIPIENT_PHONE_NUMBER: this.recipientPhone.trim(),
        PERSONAL_MESSAGE: this.personalMessage.trim(),
        DELIVERY_DATE: this.getDeliveryDate(),
        DESIGN_IMAGE: generatedDesignImage,
        TEMPLATE_ID: '',
        TEMPLATE_IMAGE: this.selectedTemplate ? this.selectedTemplate.IMAGE : '',
        selectedColor: this.selectedColor ? this.selectedColor.COLOR : '',
        BANNER_IMAGE: generatedDesignImage,
        NAME: 'customized-gift-card',
      }));

      this.$router.push({
        name: ROUTE_NAMES.GIFT_CARD_PAYMENT_METHODS,
        query: { eGift: 1 },
      });
    },
    createGiftCardDesignImage() {
      const canvas = document.createElement('canvas');
      const width = 760;
      const height = 480;
      const radius = 24;
      const ctx = canvas.getContext('2d');

      canvas.width = width;
      canvas.height = height;

      this.drawRoundedRect(ctx, 0, 0, width, height, radius);
      ctx.clip();

      const backgroundImage = this.uploadedImage || (this.selectedTemplate ? this.getTemplateImageUrl(this.selectedTemplate) : '');
      const drawBackground = backgroundImage
        ? this.loadCanvasImage(backgroundImage).then((image) => {
          const scale = Math.max(width / image.width, height / image.height);
          const imageWidth = image.width * scale;
          const imageHeight = image.height * scale;

          ctx.drawImage(
            image,
            (width - imageWidth) / 2,
            (height - imageHeight) / 2,
            imageWidth,
            imageHeight
          );
        })
        : Promise.resolve().then(() => {
          ctx.fillStyle = this.selectedColor ? this.selectedColor.COLOR : '#12421f';
          ctx.fillRect(0, 0, width, height);
        });

      return drawBackground
        .then(() => this.loadCanvasImage(require('../../assets/images/logo/ash-icon.png')))
        .then((logo) => {
          const logoSize = 120;
          const logoX = width - logoSize - 48;
          const logoY = 54;

          ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
          return canvas.toDataURL('image/png');
        })
        .catch(() => {
          this.failureToast(this.$t('giftCardDesignImageGenerationFailed'));
          throw new Error('Gift card design image generation failed');
        });
    },
    drawRoundedRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    },
    loadCanvasImage(src) {
      return new Promise((resolve, reject) => {
        const image = new Image();

        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.send-gift-card-page {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 0 4rem;
  
  .back-navigation {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    cursor: pointer;
    margin-bottom: 1.5rem;
    
    .navigation-text span {
      font-size: 16px;
      font-weight: 700;
      color: #6ab654;
    }
    .arrow-icon img {
      width: 16px;
      height: 16px;
    }
  }
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1e445c;
  margin-bottom: 2rem;
}

.customizer-container {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 3rem;
  align-items: start;
  
  @media screen and (max-width: 991px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

/* LEFT PREVIEW COLUMN */
.preview-column {
  display: flex;
  justify-content: center;
}

.card-preview-container {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.05);
  padding: 24px;
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-outer {
  background: #f1f5f9;
  border-radius: 16px;
  padding: 28px 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.card-inner {
  width: 100%;
  aspect-ratio: 1.586;
  border-radius: 12px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.1);
  padding: 20px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  
  .card-overlay-logo {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 42px;
    height: 57px;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  .card-overlay-custom-message {
    position: absolute;
    bottom: 20px;
    left: 20px;
    right: 20px;
    font-size: 14px;
    color: #ffffff;
    font-weight: 500;
    line-height: 1.3;
    word-break: break-word;
    text-shadow: 0 1px 2px rgba(0,0,0,0.2);
  }

  /* Template Overlays */
  .card-overlay-text {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    color: #ffffff;
    
    .template-text-1 {
      font-size: 20px;
      font-weight: 700;
      font-style: italic;
      color: #ffd700;
      text-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }
    
    .template-text-2, .template-text-3 {
      display: flex;
      flex-direction: column;
      gap: 4px;
      
      .title {
        font-size: 16px;
        font-weight: 700;
      }
      .divider {
        width: 40px;
        height: 2px;
        background: #ffffff;
        margin: 2px 0;
      }
      .sub {
        font-size: 10px;
        opacity: 0.85;
        line-height: 1.3;
      }
    }
  }
}

.choose-design-btn {
  background: transparent;
  color: #6ab654;
  border: 2px solid #6ab654;
  border-radius: 100px;
  padding: 8px 32px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #6ab654;
    color: #ffffff;
  }
}

.preview-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  
  .detail-line {
    display: flex;
    flex-direction: column;
    gap: 4px;
    position: relative;
    
    .label {
      font-size: 11px;
      font-weight: 700;
      color: rgba(30, 68, 92, 0.6);
      text-transform: uppercase;
    }
    
    .value {
      font-size: 16px;
      font-weight: 700;
      color: #1e445c;
      padding-bottom: 4px;

      &--amount {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;

        img {
          width: 16px;
          height: 17px;
          object-fit: contain;
        }
      }
    }
    
    .line-bar {
      width: 100%;
      height: 1px;
      background: #6ab654;
      position: absolute;
      bottom: 0;
    }
  }
}

/* RIGHT FORM COLUMN */
.form-column {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.05);
  padding: 32px;
  min-width: 0;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.form-group-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
  
  h3 {
    font-size: 18px;
    font-weight: 700;
    color: #1e445c;
    margin: 0;
  }
  
  .select-amount-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: #1e445c;
  }
}

.preset-amounts {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 0 8px;
  scrollbar-width: none;
  -ms-overflow-style: none;
  width: 100%;
  max-width: 100%;
  
  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }
  
  .amount-pill {
    background: #e8eef2;
    border: none;
    border-radius: 100px;
    padding: 10px 24px;
    font-size: 14px;
    font-weight: 700;
    color: #1e445c;
    cursor: pointer;
    transition: all 0.2s;
    flex-shrink: 0;
    
    &:hover {
      background: #dbe4eb;
    }
    
    &.active {
      background: #1e445c;
      color: #ffffff;
    }
  }
}

.custom-amount-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  
  label {
    font-size: 12px;
    font-weight: 700;
    color: rgba(30, 68, 92, 0.6);
  }
  
  input {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 12px;
    background: #e8eef2;
    padding: 0 16px;
    font-size: 15px;
    font-weight: 700;
    color: #1e445c;
    outline: none;
    
    &::placeholder {
      color: rgba(30, 68, 92, 0.4);
    }
  }
}

.input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media screen and (max-width: 576px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  &.single {
    grid-template-columns: 1fr;
  }
  
  input {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 12px;
    background: #e8eef2;
    padding: 0 16px;
    font-size: 14px;
    font-weight: 600;
    color: #1e445c;
    outline: none;
    
    &.is-invalid {
      border: 1px solid #ff4d4f;
      background: #fff2f0;
    }
    
    &::placeholder {
      color: rgba(30, 68, 92, 0.4);
    }
  }
}

.input-field-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.phone-input-group {
  display: flex;
  align-items: center;
  background: #e8eef2;
  border-radius: 12px;
  height: 48px;
  padding: 0 12px;
  position: relative;
  
  .country-code {
    display: none;
  }
  
  input {
    flex: 1;
    border: none;
    background: transparent;
    padding: 0;
    height: 100%;
    font-size: 14px;
    font-weight: 600;
    color: #1e445c;
    outline: none;
    
    &::placeholder {
      color: rgba(30, 68, 92, 0.4);
    }
  }
}

.methods-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.no-payment-methods {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  color: crimson;
}

.particular-method {
  width: 100%;
  min-height: 68px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  text-align: start;
  cursor: pointer;

  &.active {
    border-color: var(--theme-default);
  }

  .radio-field {
    display: flex;
    align-items: center;

    input[type="radio"] {
      width: 18px;
      height: 18px;
      margin: 0;
      appearance: none;
      border: 1.5px solid #9fb3bd;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
      display: grid;
      place-content: center;

      &::before {
        content: "";
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--theme-default-accent-color);
        transform: scale(0);
      }

      &:checked {
        border-color: var(--theme-default-accent-color);
        background: #eef8eb;
      }

      &:checked::before {
        transform: scale(1);
      }

      &:focus {
        outline: none;
        box-shadow: 0 0 0 3px rgba(106, 182, 84, 0.18);
      }
    }
  }

  .method-logo {
    width: 52px;
    height: 52px;
    border-radius: 4px;
    background: #f8f8f8;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      max-width: 70%;
      max-height: 70%;
      object-fit: contain;
    }

    &.auto img {
      max-width: 30px;
      max-height: 30px;
    }
  }

  .method-title {
    color: #1c1c27;
    font-size: 20px;
  }
}

.conditions-section {
  width: fit-content;
  max-width: 100%;
  min-height: 38px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.45rem 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;

  input[type="checkbox"] {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--theme-default-accent-color);
  }

  span {
    color: #1c1c27;
    font-size: 15px;
    font-weight: 700;
  }

  button {
    border: 0;
    background: transparent;
    color: var(--theme-default);
    padding: 0;
    font: inherit;
    cursor: pointer;
  }
}

textarea {
  width: 100%;
  height: 120px;
  border: none;
  border-radius: 16px;
  background: #e8eef2;
  padding: 16px;
  font-size: 14px;
  font-weight: 600;
  color: #1e445c;
  outline: none;
  resize: none;
  
  &::placeholder {
    color: rgba(30, 68, 92, 0.4);
  }
}

.char-count {
  font-size: 11px;
  font-weight: 600;
  color: rgba(30, 68, 92, 0.5);
  text-align: right;
}

.radio-group {
  display: flex;
  gap: 24px;
  
  .radio-label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    color: #1e445c;
    
    input[type="radio"] {
      width: 18px;
      height: 18px;
      margin: 0;
      appearance: none;
      border: 1.5px solid #9fb3bd;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
      display: grid;
      place-content: center;

      &::before {
        content: "";
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #6ab654;
        transform: scale(0);
      }

      &:checked {
        border-color: #6ab654;
        background: #eef8eb;
      }

      &:checked::before {
        transform: scale(1);
      }

      &:focus {
        outline: none;
        box-shadow: 0 0 0 3px rgba(106, 182, 84, 0.18);
      }
    }
  }
}

.datepicker-container {
  margin-top: 8px;
}

.delivery-time-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.delivery-time-slot {
  min-width: 86px;
  height: 38px;
  border: 1px solid #cfe5c8;
  border-radius: 8px;
  background: #ffffff;
  color: #1e445c;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;

  &.active {
    background: #6ab654;
    border-color: #6ab654;
    color: #ffffff;
  }
}

.validation-error {
  font-size: 11px;
  font-weight: 600;
  color: #ff4d4f;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-footer {
  margin-top: 1rem;
}

.send-gift-card-btn {
  width: 100%;
  height: 50px;
  background: #1e445c;
  color: #ffffff;
  border: 0;
  border-radius: 7px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

/* DESIGN CUSTOMIZATION DIALOG MODAL SCSS */
.custom-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  backdrop-filter: blur(4px);
}

.custom-modal-container {
  background: #ffffff;
  border-radius: 24px;
  width: 100%;
  max-width: 900px;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.15);
  position: relative;
  overflow: hidden;
  padding: 36px;
  
  .modal-close-btn {
    position: absolute;
    top: 20px;
    right: 20px;
    background: transparent;
    border: none;
    font-size: 28px;
    color: #9fb3bd;
    cursor: pointer;
    line-height: 1;
    
    &:hover {
      color: #1e445c;
    }
  }
}

.modal-body-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 3rem;
  margin-bottom: 24px;
  
  @media screen and (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

/* MODAL LEFT UPLOAD SIDE */
.modal-upload-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.upload-drag-zone {
  width: 100%;
  aspect-ratio: 1.58;
  border: 2px dashed rgba(30, 68, 92, 0.2);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #f8fafc;
  overflow: hidden;
  transition: all 0.2s;
  
  &:hover, &.is-dragging {
    border-color: #6ab654;
    background: rgba(106, 182, 84, 0.03);
  }
  
  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: rgba(30, 68, 92, 0.6);
    
    p {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
    }
    
    .upload-icon-box {
      color: #9fb3bd;
    }
  }
  
  .upload-preview {
    width: 100%;
    height: 100%;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.upload-btn {
  background: transparent;
  color: #6ab654;
  border: none;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
}

/* MODAL RIGHT OPTIONS SIDE */
.modal-options-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.option-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  h3 {
    font-size: 16px;
    font-weight: 700;
    color: #1e445c;
    margin: 0;
  }
}

.templates-grid {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px;
  scrollbar-width: none;
  -ms-overflow-style: none;
  
  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }
  
  .template-box {
    width: 140px;
    flex-shrink: 0;
    aspect-ratio: 1.58;
    border-radius: 8px;
    border: 3px solid transparent;
    cursor: pointer;
    padding: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    color: #ffffff;
    box-shadow: 0 4px 10px rgba(0,0,0,0.06);
    transition: transform 0.2s;
    overflow: hidden;
    position: relative;
    
    &.active {
      border-color: #6ab654;
      transform: scale(1.03);
    }
    
    .template-title-overlay {
      width: 100%;
      background: rgba(0, 0, 0, 0.45);
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      padding: 6px;
      text-align: center;
      box-sizing: border-box;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
  }
}

.color-slider-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  
  .arrow-btn {
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    
    img {
      width: 28px;
      height: 28px;
      display: block;
      transition: transform 0.1s;
    }
    
    &:hover img {
      transform: scale(1.08);
    }
    
    &:active img {
      transform: scale(0.95);
    }
  }
  
  .colors-dots-container {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    padding: 4px;
    flex: 1;
    scrollbar-width: none;
    
    &::-webkit-scrollbar {
      display: none;
    }
  }
  
  .color-dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    cursor: pointer;
    flex-shrink: 0;
    border: 2px solid transparent;
    transition: transform 0.1s;
    
    &:hover {
      transform: scale(1.1);
    }
    
    &.active {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px #6ab654;
      transform: scale(1.1);
    }
  }
}

.notice-info {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  color: rgba(30, 68, 92, 0.6);
  font-size: 12px;
  
  .info-icon {
    font-size: 14px;
    color: rgba(30, 68, 92, 0.4);
  }
  
  p {
    margin: 0;
    line-height: 1.3;
  }
}

.modal-footer-save {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.modal-save-btn {
  width: 100%;
  max-width: 400px;
  height: 48px;
  background: #ffffff;
  color: #6ab654;
  border: 2px solid #6ab654;
  border-radius: 100px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #6ab654;
    color: #ffffff;
  }
}

/* Animations */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}
</style>

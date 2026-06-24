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
              <div class="card-overlay-logo">
                <img src="../../assets/images/logo/ash-green-logo.svg" alt="Almoosa Health Group" :class="{ 'logo-white': hasDarkBg || selectedTemplate }" />
              </div>
              <div class="card-overlay-text" v-if="selectedTemplate">
                <div v-if="selectedTemplate === 'template1'" class="template-text-1">Premium Care</div>
                <div v-if="selectedTemplate === 'template2'" class="template-text-2">
                  <div class="title">Gift of Wellness</div>
                  <div class="divider"></div>
                  <div class="sub">"Hoping this path to wellness brings you peace and renewed strength."</div>
                </div>
                <div v-if="selectedTemplate === 'template3'" class="template-text-3">
                  <div class="title">Gift of Care</div>
                  <div class="divider"></div>
                  <div class="sub">"May this gift provide comfort and support on your journey to optimal health."</div>
                </div>
              </div>
              <div class="card-overlay-custom-message" v-if="cardMessage && !selectedTemplate && !uploadedImage">
                {{ cardMessage }}
              </div>
            </div>
            
            <button class="choose-design-btn" type="button" @click="openDesignModal">
              {{ $t('choose-design') }}
            </button>
          </div>

          <div class="preview-details">
            <div class="detail-line">
              <span class="label">Amount</span>
              <span class="value">{{ formattedAmount }}</span>
              <div class="line-bar"></div>
            </div>
            <div class="detail-line">
              <span class="label">From</span>
              <span class="value">{{ senderName || '---' }}</span>
              <div class="line-bar"></div>
            </div>
            <div class="detail-line">
              <span class="label">To</span>
              <span class="value">{{ recipientName || '---' }}</span>
              <div class="line-bar"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- RIGHT COLUMN: FORM FIELDS -->
      <section class="form-column">
        <div class="form-section">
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
                v-for="amt in presets" 
                :key="amt" 
                class="amount-pill" 
                :class="{ active: amount === amt }" 
                @click="selectPreset(amt)"
              >
                {{ amt }}
              </button>
            </div>
            
            <div class="custom-amount-wrapper">
              <label for="custom-amount-input">{{ $t('or-enter-amount') }}</label>
              <input 
                id="custom-amount-input" 
                type="number" 
                v-model.number="customAmount" 
                @input="onCustomAmountInput" 
                placeholder="Enter custom amount"
                min="50" 
                max="5000"
              />
              <span class="validation-error" v-if="customAmountError">{{ customAmountError }}</span>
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
                  placeholder="Enter Name*" 
                  :class="{ 'is-invalid': errors.senderName }"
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
                  placeholder="Phone Number*" 
                  :class="{ 'is-invalid': errors.senderPhone }"
                />
                <span class="validation-error" v-if="errors.senderPhone">{{ $t('field-required') }}</span>
              </div>
            </div>
            <div class="input-row single">
              <input type="email" v-model="senderEmail" placeholder="Enter Email" />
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
                  placeholder="Enter Name*" 
                  :class="{ 'is-invalid': errors.recipientName }"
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
                  placeholder="Phone Number*" 
                  :class="{ 'is-invalid': errors.recipientPhone }"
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
              placeholder="Enter a message..." 
              maxlength="255"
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
          </div>

          <!-- Submit Button -->
          <div class="action-footer">
            <button class="send-gift-card-btn" type="button" @click="submitGiftCard">
              {{ $t('send-gift-card') }}
            </button>
          </div>
        </div>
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
                  <div class="template-box bg-template-1" :class="{ active: tempSelectedTemplate === 'template1' }" @click="selectTemplate('template1')">
                    <div class="template-title italic gold-text">Premium Care</div>
                  </div>
                  <div class="template-box bg-template-2" :class="{ active: tempSelectedTemplate === 'template2' }" @click="selectTemplate('template2')">
                    <div class="template-title small-title">Gift of Wellness</div>
                    <div class="template-subtitle">"Hoping this path to wellness..."</div>
                  </div>
                  <div class="template-box bg-template-3" :class="{ active: tempSelectedTemplate === 'template3' }" @click="selectTemplate('template3')">
                    <div class="template-title small-title">Gift of Care</div>
                    <div class="template-subtitle">"May this gift provide comfort..."</div>
                  </div>
                </div>
              </div>

              <!-- Select solid colors -->
              <div class="option-section">
                <h3>{{ $t('select-color') }}</h3>
                <div class="color-slider-wrapper">
                  <button class="arrow-btn" type="button" @click="scrollColors('left')">&lt;</button>
                  <div class="colors-dots-container" ref="colorsContainer">
                    <div 
                      class="color-dot" 
                      v-for="color in colors" 
                      :key="color.value"
                      :style="{ background: color.value }"
                      :class="{ active: tempSelectedColor === color.value }"
                      @click="selectColor(color.value)"
                    >
                    </div>
                  </div>
                  <button class="arrow-btn" type="button" @click="scrollColors('right')">&gt;</button>
                </div>
              </div>

              <!-- Add a personal message on card -->
              <div class="option-section">
                <h3>{{ $t('add-personal-message') }}</h3>
                <textarea 
                  class="card-msg-textarea" 
                  v-model="tempCardMessage" 
                  placeholder="You can add a message on the card only if you apply color to the background"
                  maxlength="50"
                  :disabled="!!tempSelectedTemplate || !!tempUploadedImage"
                ></textarea>
                <div class="char-count">{{ 50 - (tempCardMessage || '').length }} characters remain</div>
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
      presets: [200, 1000, 5000],
      amount: 200,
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
      
      baseGiftCard: null,
      
      // Design Customizations
      selectedTemplate: 'template1', // Default template
      selectedColor: null,
      uploadedImage: null,
      cardMessage: '',
      
      // Modal Temp Selections
      isDesignModalOpen: false,
      isDragging: false,
      tempSelectedTemplate: 'template1',
      tempSelectedColor: null,
      tempUploadedImage: null,
      tempCardMessage: '',
      
      errors: {
        senderName: false,
        senderPhone: false,
        recipientName: false,
        recipientPhone: false,
        deliveryDate: false,
      },
      
      colors: [
        { value: '#4d9342', name: 'green' },
        { value: '#3a5975', name: 'slate-blue' },
        { value: '#d2e5f3', name: 'light-blue' },
        { value: '#1f738a', name: 'teal' },
        { value: '#adcbc8', name: 'sage' },
        { value: '#9d7070', name: 'dusty-rose' },
        { value: '#f3cece', name: 'coral-pink' },
        { value: '#d2d2d2', name: 'grey' }
      ]
    };
  },
  computed: {
    formattedAmount() {
      return this.amount ? `${this.amount} SAR` : '---';
    },
    hasDarkBg() {
      if (this.selectedColor) {
        const darkColors = ['#4d9342', '#3a5975', '#1f738a', '#9d7070'];
        return darkColors.includes(this.selectedColor);
      }
      return false;
    },
    cardStyles() {
      if (this.uploadedImage) {
        return {
          backgroundImage: `url(${this.uploadedImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      if (this.selectedColor) {
        return {
          background: this.selectedColor,
        };
      }
      if (this.selectedTemplate === 'template1') {
        return { background: 'linear-gradient(135deg, #1b4d22 0%, #0c2b11 100%)' };
      }
      if (this.selectedTemplate === 'template2') {
        return { background: 'linear-gradient(135deg, #0f6c82 0%, #073845 100%)' };
      }
      if (this.selectedTemplate === 'template3') {
        return { background: 'linear-gradient(135deg, #62b847 0%, #3f852b 100%)' };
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
    this.fetchBaseGiftCard();
  },
  methods: {
    fetchBaseGiftCard() {
      EPharmacyService.getGiftCards().then((resp) => {
        const { status, data } = resp.data;
        if (status && data.items && data.items.length > 0) {
          this.baseGiftCard = data.items[0];
        }
      });
    },
    selectPreset(val) {
      this.amount = val;
      this.customAmount = null;
      this.customAmountError = '';
    },
    onCustomAmountInput() {
      const val = this.customAmount;
      if (val === null || val === '') {
        this.amount = 200; // Reset to default preset
        this.customAmountError = '';
        return;
      }
      if (val < 50 || val > 5000) {
        this.customAmountError = 'Amount must be between 50 and 5,000 SAR';
      } else {
        this.customAmountError = '';
      }
      this.amount = val;
    },
    
    // Modal Management
    openDesignModal() {
      this.tempSelectedTemplate = this.selectedTemplate;
      this.tempSelectedColor = this.selectedColor;
      this.tempUploadedImage = this.uploadedImage;
      this.tempCardMessage = this.cardMessage;
      this.isDesignModalOpen = true;
    },
    closeDesignModal() {
      this.isDesignModalOpen = false;
    },
    selectTemplate(tmpl) {
      this.tempSelectedTemplate = tmpl;
      this.tempSelectedColor = null;
      this.tempUploadedImage = null;
      this.tempCardMessage = '';
    },
    selectColor(col) {
      this.tempSelectedColor = col;
      this.tempSelectedTemplate = null;
      this.tempUploadedImage = null;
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
          this.tempSelectedTemplate = null;
          this.tempSelectedColor = null;
          this.tempCardMessage = '';
        };
        reader.readAsDataURL(file);
      }
    },
    saveDesignChoices() {
      this.selectedTemplate = this.tempSelectedTemplate;
      this.selectedColor = this.tempSelectedColor;
      this.uploadedImage = this.tempUploadedImage;
      this.cardMessage = this.tempCardMessage;
      this.closeDesignModal();
    },
    
    validateForm() {
      this.errors.senderName = !this.senderName.trim();
      this.errors.senderPhone = !this.senderPhone.trim();
      this.errors.recipientName = !this.recipientName.trim();
      this.errors.recipientPhone = !this.recipientPhone.trim();
      this.errors.deliveryDate = this.deliveryMode === 'future' && !this.deliveryDate;
      
      if (this.customAmount && (this.customAmount < 50 || this.customAmount > 5000)) {
        this.customAmountError = 'Amount must be between 50 and 5,000 SAR';
        return false;
      }
      
      return !Object.values(this.errors).some(x => x);
    },
    
    submitGiftCard() {
      if (!this.validateForm()) {
        this.failureToast(this.$t('validation.error') || 'Please fix the validation errors.');
        return;
      }
      
      const payload = {
        // Base Gift Card details
        ID: this.baseGiftCard ? this.baseGiftCard.ID : 1,
        NAME: 'Customized Gift Card',
        AMOUNT: this.amount,
        BANNER_IMAGE: this.uploadedImage || (this.baseGiftCard ? this.baseGiftCard.BANNER_IMAGE : '') || '',
        
        // Custom fields passed to payment page
        senderName: this.senderName,
        senderPhone: `+966${this.senderPhone}`,
        senderEmail: this.senderEmail,
        recipientName: this.recipientName,
        recipientPhone: `+966${this.recipientPhone}`,
        personalMessage: this.personalMessage,
        deliveryMode: this.deliveryMode,
        deliveryDate: this.deliveryDate,
        
        // Flattened Design selection
        selectedTemplate: this.selectedTemplate || '',
        selectedColor: this.selectedColor || '',
        uploadedImage: this.uploadedImage || '',
        cardMessage: this.cardMessage || '',
      };
      
      // Navigate to Payment Methods page
      this.$router.push({
        name: ROUTE_NAMES.GIFT_CARD_PAYMENT_METHODS,
        query: payload,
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
    width: 60px;
    
    img {
      width: 100%;
      height: auto;
      
      &.logo-white {
        filter: brightness(0) invert(1);
      }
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
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 700;
    color: #1e445c;
    border-right: 1px solid rgba(30, 68, 92, 0.15);
    padding-right: 10px;
    margin-right: 10px;
    cursor: pointer;
    user-select: none;
    
    .flag {
      font-size: 16px;
    }
    .chevron-down {
      font-size: 8px;
      opacity: 0.6;
    }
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
      accent-color: #6ab654;
    }
  }
}

.datepicker-container {
  margin-top: 8px;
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
  height: 56px;
  background: #ffffff;
  color: #6ab654;
  border: 2px solid #6ab654;
  border-radius: 100px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(106, 182, 84, 0.1);
  
  &:hover {
    background: #6ab654;
    color: #ffffff;
  }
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
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  
  .template-box {
    aspect-ratio: 1.58;
    border-radius: 8px;
    border: 3px solid transparent;
    cursor: pointer;
    padding: 10px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    color: #ffffff;
    box-shadow: 0 4px 10px rgba(0,0,0,0.06);
    transition: transform 0.2s;
    
    &.active {
      border-color: #6ab654;
      transform: scale(1.03);
    }
    
    &.bg-template-1 { background: linear-gradient(135deg, #1b4d22 0%, #0c2b11 100%); }
    &.bg-template-2 { background: linear-gradient(135deg, #0f6c82 0%, #073845 100%); }
    &.bg-template-3 { background: linear-gradient(135deg, #62b847 0%, #3f852b 100%); }
    
    .template-title {
      font-size: 10px;
      font-weight: 700;
      line-height: 1.1;
      
      &.italic { font-style: italic; }
      &.gold-text { color: #ffd700; }
    }
    
    .template-subtitle {
      font-size: 6px;
      opacity: 0.8;
      margin-top: 2px;
      line-height: 1.1;
    }
  }
}

.color-slider-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  
  .arrow-btn {
    background: #6ab654;
    color: #ffffff;
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 50%;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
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

.card-msg-textarea {
  width: 100%;
  height: 80px;
  border-radius: 12px;
  background: #e8eef2;
  border: none;
  padding: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #1e445c;
  resize: none;
  outline: none;
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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

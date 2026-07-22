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
              <div class="card-overlay-custom-message" v-if="cardMessage && selectedColor">
                {{ cardMessage }}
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
        <form class="form-section" novalidate @submit.prevent="submitGiftCard">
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
            <h3 style="color: black;">{{ $t('sender-info') }}</h3>
            <div class="input-row">
              <div class="input-field-wrap">
                <input 
                  type="text" 
                  name="senderName"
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
                  name="senderPhone"
                  v-model="senderPhone" 
                  inputmode="numeric"
                  maxlength="9"
                  pattern="5[0-9]{8}"
                  @input="sanitizePhoneField('senderPhone')"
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
                  name="senderEmail"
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
            <h3 style="color: black;">{{ $t('recipients-info') }}</h3>
            <div class="input-row">
              <div class="input-field-wrap">
                <input 
                  type="text" 
                  name="recipientName"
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
                  name="recipientPhone"
                  v-model="recipientPhone" 
                  inputmode="numeric"
                  maxlength="9"
                  pattern="5[0-9]{8}"
                  @input="sanitizePhoneField('recipientPhone')"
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
            <h3 style="color: black;">{{ $t('add-personal-message') }}</h3>
            <textarea 
              name="personalMessage"
              v-model="personalMessage" 
              :placeholder="$t('giftCardEnterMessage')" 
              maxlength="255"
              required
            ></textarea>
            <div class="char-count">{{ $t('charactersRemain', { count: 255 - personalMessage.length }) }}</div>
          </div>

          <!-- Delivery date -->
          <div class="form-group-block delivery-date-block">
            <h3 style="color: black;">{{ $t('delivery-date') }}</h3>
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
            
            <div class="gift-card-date-picker" v-if="deliveryMode === 'future'">
              <h4>{{ $t('choose-a-date') }}</h4>
              <div class="gift-card-date-options">
                <button
                  type="button"
                  v-for="option in deliveryDateOptions"
                  :key="option.value"
                  class="gift-card-date-option"
                  :class="{ active: deliveryDate === option.value }"
                  @click="selectDeliveryDate(option.value)"
                >
                  <span class="gift-card-date-option__label">{{ option.label }}</span>
                  <span class="gift-card-date-option__date">{{ option.dateLabel }}</span>
                  <span class="gift-card-date-option__radio"></span>
                </button>
              </div>
              <span class="validation-error" v-if="errors.deliveryDate">{{ $t('field-required') }}</span>

              <div class="delivery-time-row" v-if="deliveryDate && deliveryTimeSlots.length">
                <button class="delivery-time-arrow prev" type="button" @click="scrollDeliveryTimes(-1)">
                  <span></span>
                </button>
                <div class="delivery-time-slots">
                  <button
                    type="button"
                    v-for="slot in visibleDeliveryTimeSlots"
                    :key="slot.value"
                    class="delivery-time-slot"
                    :class="{ active: deliveryTime === slot.value }"
                    @click="deliveryTime = slot.value"
                  >
                    {{ slot.label }}
                  </button>
                </div>
                <button class="delivery-time-arrow next" type="button" @click="scrollDeliveryTimes(1)">
                  <span></span>
                </button>
              </div>
              <div class="no-slots-found" v-else-if="deliveryDate">
                {{ $t('noSlotsFound') }}
              </div>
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
                
                <div class="upload-placeholder" v-if="!hasTempDesignPreview">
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
                  <div class="modal-design-preview" :style="tempDesignPreviewStyle">
                    <img class="modal-design-preview__logo" src="../../assets/images/logo/ash-icon.png" alt="Almoosa Health Group" />
                    <div class="modal-design-preview__message" v-if="tempCardMessage && tempSelectedColor">
                      {{ tempCardMessage }}
                    </div>
                  </div>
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

              <div class="option-section" v-if="tempSelectedColor">
                <h3>{{ $t('add-personal-message') }}</h3>
                <textarea
                  class="card-msg-textarea"
                  v-model="tempCardMessage"
                  :placeholder="$t('giftCardMessagePlaceholder')"
                  maxlength="50"
                ></textarea>
                <div class="char-count">{{ $t('charactersRemain', { count: 50 - (tempCardMessage || '').length }) }}</div>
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
      deliveryTimeStartIndex: 0,
      
      baseGiftCard: null,
      
      // Design Customizations
      selectedTemplate: null,
      selectedColor: null,
      uploadedImage: null,
      uploadedImageFile: null,
      cardMessage: '',
      
      // Modal Temp Selections
      isDesignModalOpen: false,
      isDragging: false,
      tempSelectedTemplate: null,
      tempSelectedColor: null,
      tempUploadedImage: null,
      tempUploadedImageFile: null,
      tempCardMessage: '',
      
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
    },
    hasTempDesignPreview() {
      return !!(this.tempUploadedImage || this.tempSelectedTemplate || this.tempSelectedColor);
    },
    tempDesignPreviewStyle() {
      if (this.tempUploadedImage) {
        return {
          backgroundImage: 'url(' + this.tempUploadedImage + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      if (this.tempSelectedTemplate) {
        return {
          backgroundImage: 'url(' + this.getTemplateImageUrl(this.tempSelectedTemplate) + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      }
      if (this.tempSelectedColor) {
        return {
          background: this.tempSelectedColor.COLOR,
        };
      }
      return {};
    },
    deliveryDateOptions() {
      const today = new Date();

      return [0, 1, 2].map((dayOffset) => {
        const date = new Date(today);
        date.setDate(today.getDate() + dayOffset);

        return {
          label: dayOffset === 0
            ? this.$t('today')
            : dayOffset === 1
              ? this.$t('tomorrow')
              : date.toLocaleDateString('en-US', { weekday: 'long' }),
          dateLabel: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
          value: this.formatDateValue(date),
        };
      });
    },
    deliveryTimeSlots() {
      if (!this.deliveryDate) return [];

      const todayValue = this.formatDateValue(new Date());
      const now = new Date();
      const startHour = this.deliveryDate === todayValue
        ? now.getHours() + (now.getMinutes() || now.getSeconds() || now.getMilliseconds() ? 1 : 0)
        : 0;

      return Array.from({ length: Math.max(24 - startHour, 0) }, (_, index) => {
        const hour = startHour + index;

        return {
          label: this.formatHourSlotLabel(hour),
          value: `${String(hour).padStart(2, '0')}:00`,
        };
      });
    },
    visibleDeliveryTimeSlots() {
      return this.deliveryTimeSlots.slice(this.deliveryTimeStartIndex, this.deliveryTimeStartIndex + 4);
    },
  },
  mounted() {
    // this.fetchBaseGiftCard();
    this.restoreGiftCardDraft();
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
              if (!this.customAmount && !this.amount) {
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
    formatDateValue(date) {
      const pad = value => String(value).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    },
    formatHourSlotLabel(hour) {
      const normalizedHour = hour % 24;
      const period = normalizedHour >= 12 ? 'PM' : 'AM';
      const displayHour = normalizedHour % 12 || 12;

      return `${String(displayHour).padStart(2, '0')}:00 ${period}`;
    },
    selectDeliveryDate(value) {
      this.deliveryDate = value;
      this.deliveryTime = '';
      this.deliveryTimeStartIndex = 0;
    },
    scrollDeliveryTimes(direction) {
      const maxStartIndex = Math.max(this.deliveryTimeSlots.length - 4, 0);
      const nextIndex = this.deliveryTimeStartIndex + direction;

      this.deliveryTimeStartIndex = Math.min(Math.max(nextIndex, 0), maxStartIndex);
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
      this.tempUploadedImageFile = null;
      this.tempCardMessage = '';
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
          this.tempCardMessage = '';
        };
        reader.readAsDataURL(file);
      }
    },
    saveDesignChoices() {
      this.selectedTemplate = this.tempSelectedTemplate;
      this.selectedColor = this.tempSelectedColor;
      this.uploadedImage = this.tempUploadedImage;
      this.uploadedImageFile = this.tempUploadedImageFile;
      this.cardMessage = this.selectedColor ? this.tempCardMessage : '';
      this.closeDesignModal();
    },
    getGiftCardDraft() {
      return {
        selectedPriceId: this.selectedPriceId,
        amount: this.amount,
        customAmount: this.customAmount,
        senderName: this.senderName,
        senderPhone: this.senderPhone,
        senderEmail: this.senderEmail,
        recipientName: this.recipientName,
        recipientPhone: this.recipientPhone,
        personalMessage: this.personalMessage,
        deliveryMode: this.deliveryMode,
        deliveryDate: this.deliveryDate,
        deliveryTime: this.deliveryTime,
        deliveryTimeStartIndex: this.deliveryTimeStartIndex,
        selectedTemplate: this.selectedTemplate,
        selectedColor: this.selectedColor,
        uploadedImage: this.uploadedImage,
        cardMessage: this.cardMessage,
      };
    },
    restoreGiftCardDraft() {
      const draft = JSON.parse(sessionStorage.getItem('sendGiftCardDraft') || 'null');

      if (!draft) return;

      this.selectedPriceId = draft.selectedPriceId || null;
      this.amount = draft.amount || null;
      this.customAmount = draft.customAmount || null;
      this.senderName = draft.senderName || '';
      this.senderPhone = this.normalizePhoneNumber(draft.senderPhone);
      this.senderEmail = draft.senderEmail || '';
      this.recipientName = draft.recipientName || '';
      this.recipientPhone = this.normalizePhoneNumber(draft.recipientPhone);
      this.personalMessage = draft.personalMessage || '';
      this.deliveryMode = draft.deliveryMode || 'now';
      this.deliveryDate = draft.deliveryDate || '';
      this.deliveryTime = draft.deliveryTime || '';
      this.deliveryTimeStartIndex = draft.deliveryTimeStartIndex || 0;
      this.selectedTemplate = draft.selectedTemplate || null;
      this.selectedColor = draft.selectedColor || null;
      this.uploadedImage = draft.uploadedImage || null;
      this.uploadedImageFile = null;
      this.cardMessage = draft.cardMessage || '';
    },
    getNativeValidationMessage() {
      const invalidField = this.$el.querySelector('.form-section :invalid');

      if (!invalidField) return '';

      if (invalidField.name === 'senderEmail' && invalidField.validity.typeMismatch) {
        return this.$t('giftCardEmailValidation');
      }
      if (invalidField.name === 'senderName') return this.$t('giftCardSenderNameRequired');
      if (invalidField.name === 'senderPhone') {
        return invalidField.validity.valueMissing
          ? this.$t('giftCardSenderPhoneRequired')
          : this.$t('giftCardSenderPhoneValidation');
      }
      if (invalidField.name === 'senderEmail') return this.$t('giftCardSenderEmailRequired');
      if (invalidField.name === 'recipientName') return this.$t('giftCardRecipientNameRequired');
      if (invalidField.name === 'recipientPhone') {
        return invalidField.validity.valueMissing
          ? this.$t('giftCardRecipientPhoneRequired')
          : this.$t('giftCardRecipientPhoneValidation');
      }
      if (invalidField.name === 'personalMessage') return this.$t('giftCardPersonalMessageRequired');

      return invalidField.validationMessage || this.$t('giftCardFixValidationErrors');
    },
    sanitizePhoneField(fieldName) {
      this[fieldName] = (this[fieldName] || '').replace(/\D/g, '').slice(0, 9);
    },
    normalizePhoneNumber(phoneNumber) {
      let digits = (phoneNumber || '').replace(/\D/g, '');

      if (digits.indexOf('966') === 0) {
        digits = digits.slice(3);
      }

      return digits.slice(0, 9);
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
        return this.$t('giftCardAmountRequired');
      }
      if (this.errors.deliveryDate) {
        return this.$t('giftCardDeliveryDateRequired');
      }
      if (this.errors.deliveryTime) {
        return this.$t('giftCardDeliveryTimeRequired');
      }
      if (!this.uploadedImage && !this.selectedTemplate && !this.selectedColor) {
        return this.$t('giftCardDesignRequired');
      }
      
      return '';
    },
    getDeliveryDate() {
      if (this.deliveryMode === 'now') return null;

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
      const nativeValidationMessage = this.getNativeValidationMessage();
      if (nativeValidationMessage) {
        const invalidField = this.$el.querySelector('.form-section :invalid');
        if (invalidField) invalidField.focus();
        this.warningToast(nativeValidationMessage);
        return;
      }

      const validationMessage = this.validateForm();
      if (validationMessage) {
        this.warningToast(validationMessage);
        return;
      }

      let generatedDesignImage = '';

      try {
        generatedDesignImage = await this.createGiftCardDesignImage();
      } catch {
        return;
      }

      sessionStorage.setItem('sendGiftCardDraft', JSON.stringify(this.getGiftCardDraft()));
      sessionStorage.setItem('sendGiftCardPayload', JSON.stringify({
        isEGift: true,
        AMOUNT: this.amount,
        SENDER_NAME: this.senderName.trim(),
        SENDER_PHONE_NUMBER: `+966${this.senderPhone.trim()}`,
        SENDER_EMAIL: this.senderEmail.trim(),
        RECIPIENT_NAME: this.recipientName.trim(),
        RECIPIENT_PHONE_NUMBER: `+966${this.recipientPhone.trim()}`,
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
          if (this.cardMessage && this.selectedColor) {
            this.drawCardMessage(ctx, this.cardMessage, 56, height - 150, width - 112);
          }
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
    drawCardMessage(ctx, message, x, y, maxWidth) {
      const words = message.split(' ');
      const lines = [];
      let line = '';

      ctx.fillStyle = '#ffffff';
      ctx.font = '500 34px Arial';
      ctx.textBaseline = 'top';

      words.forEach((word) => {
        const testLine = line ? `${line} ${word}` : word;

        if (ctx.measureText(testLine).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = testLine;
        }
      });

      if (line) lines.push(line);

      lines.slice(0, 3).forEach((text, index) => {
        ctx.fillText(text, x, y + (index * 42));
      });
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
    bottom: 42px;
    left: 28px;
    right: 28px;
    font-size: 14px;
    color: #ffffff;
    font-weight: 600;
    line-height: 1.3;
    word-break: break-word;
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
    color: #ffffff;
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
    display: flex;
    align-items: center;
    padding-right: 10px;
    margin-right: 10px;
    border-right: 1px solid rgba(30, 68, 92, 0.15);
    color: #1e445c;
    font-size: 14px;
    font-weight: 700;
    user-select: none;

    span {
      display: none;
    }

    &::before {
      content: "+966";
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

.delivery-date-block {
  .radio-group {
    flex-direction: column;
    gap: 12px;

    .radio-label {
      font-size: 18px;
      font-weight: 500;

      input[type="radio"] {
        width: 18px;
        height: 18px;
        border-color: #1e445c;

        &::before {
          width: 14px;
          height: 14px;
          background: #6ab654;
          clip-path: polygon(14% 44%, 0 58%, 37% 95%, 100% 18%, 86% 6%, 35% 68%);
          border-radius: 0;
        }

        &:checked {
          border-color: #6ab654;
          background: #6ab654;
        }

        &:focus {
          box-shadow: 0 0 0 3px rgba(106, 182, 84, 0.2);
        }
      }
    }
  }
}

.gift-card-date-picker {
  h4 {
    margin: 4px 0 14px;
    padding-bottom: 18px;
    border-bottom: 1px solid #dbe4eb;
    color: #1e445c;
    font-size: 28px;
    font-weight: 500;
  }
}

.gift-card-date-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 26px;
}

.gift-card-date-option {
  position: relative;
  min-height: 98px;
  border: 1px solid #e0e5ea;
  border-radius: 16px;
  background: #ffffff;
  padding: 20px 44px 16px 18px;
  text-align: start;
  color: #1e445c;
  cursor: pointer;

  &.active {
    border-color: #6ab654;
    background: #f3fbf1;
  }

  &__label {
    display: block;
    margin-bottom: 12px;
    font-size: 16px;
    font-weight: 700;
  }

  &__date {
    display: block;
    font-size: 15px;
    font-weight: 500;
  }

  &__radio {
    position: absolute;
    top: 24px;
    right: 16px;
    width: 18px;
    height: 18px;
    border: 2px solid #cbd6df;
    border-radius: 50%;
    background: #ffffff;
  }

  &.active &__radio {
    border-color: #6ab654;
    background: #6ab654;

    &::before {
      content: "";
      position: absolute;
      left: 4px;
      top: 2px;
      width: 6px;
      height: 10px;
      border: solid #ffffff;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
  }
}

.delivery-time-row {
  display: grid;
  grid-template-columns: 60px 1fr 60px;
  gap: 18px;
  align-items: center;
}

.delivery-time-slots {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.delivery-time-slot {
  height: 52px;
  border: 1px solid #e0e5ea;
  border-radius: 16px;
  background: #ffffff;
  color: #1e445c;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;

  &.active {
    background: #f3fbf1;
    border-color: #6ab654;
  }
}

.delivery-time-arrow {
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 50%;
  background: #6ab654;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &.prev {
    background: rgba(106, 182, 84, 0.7);
  }

  span {
    width: 14px;
    height: 14px;
    border-top: 4px solid #ffffff;
    border-right: 4px solid #ffffff;
  }

  &.prev span {
    transform: rotate(-135deg);
  }

  &.next span {
    transform: rotate(45deg);
  }
}

.no-slots-found {
  color: #6b7f8d;
  font-size: 14px;
  font-weight: 600;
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
  }
}

.modal-design-preview {
  width: 100%;
  height: 100%;
  position: relative;
  background: #f8fafc;
  background-size: cover;
  background-position: center;

  &__logo {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 58px;
    height: 58px;
    object-fit: contain;
  }

  &__message {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 34px;
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    word-break: break-word;
  }
}

.card-msg-textarea {
  width: 100%;
  height: 104px;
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

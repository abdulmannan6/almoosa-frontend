<template>
  <div class="select-location-map">
    <div class="map-wrapper">
      <div class="map-canvas">
        <GmapMap
          :center="center"
          :zoom="zoom"
          map-type-id="roadmap"
          :options="{ fullscreenControl: false }"
          style="display:block; width: 100%; height: 100%"
          @click="onMapClick"
        >
          <GmapMarker v-if="marker.position" :position="marker.position" />
        </GmapMap>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <button class="back-btn" @click="$router.back()">
          <span class="icon-dark" aria-hidden="true"></span>
        </button>
        <span>{{ $t('addShippingAddress')  }}</span>
      </div>

      <div class="field search">
        <GmapAutocomplete
          class="search-input"
          :options="autocompleteOptions"
          @place_changed="onPlaceChanged"
          @input="onInput"
          ref="autocomplete"
          v-model="addressText"
        >
          <img src="../../assets/images/header/white-search.svg" />
          <input :placeholder="$t('searchLocation') " />
        </GmapAutocomplete>
        <button class="loc-btn" @click="useMyLocation">
                 <img src="../../assets/images/pharmacy/gps.svg" alt="" />

        </button>
      </div>

      <div class="hint">
        <img src="../../assets/images/pharmacy/green-location.svg" alt="" />
        <span>{{ $t('searchOrMovePin') }}</span>
      </div>

      <div class="address-type">
        <div class="title">{{ $t('addressType') }}</div>
        <div class="types radio-content">
          <label class="pill" :class="{ active: addressType === 'home' }">
            <input type="radio" value="home" v-model="addressType" />
            <span>{{ $t('home')}}</span>
          </label>
          <label class="pill" :class="{ active: addressType === 'work' }">
            <input type="radio" value="work" v-model="addressType" />
            <span>{{ $t('work') }}</span>
          </label>
          <label class="pill" :class="{ active: addressType === 'other' }">
            <input type="radio" value="other" v-model="addressType" />
            <span>{{ $t('other') }}</span>
          </label>
        </div>
      </div>

      <div class="field" v-if="addressType ==='other'">
        <input
          :placeholder="$t('enterTheAddressType')"
          v-model="otherType"
          :disabled="addressType !== 'other'"
        />
      </div>

 

      <!-- <button class="confirm" @click="confirmLocation">
        {{ $t('confirmLocation')}}
      </button> -->
          <button class="confirm" v-if="!isSubmissionLoading" @click="confirmLocation">
        {{ $t('confirmLocation') }}
      </button>
      <div class="loader-section" v-if="isSubmissionLoading">
        <span class="loader"></span>
      </div>
    </div>
  </div>
</template>

<script>
import * as VueGoogleMaps from 'vue2-google-maps'
import { EPharmacyService } from '../../services'

export default {
  name: 'select-location-map',
  components: {
    GmapMap: VueGoogleMaps.Map,
    GmapMarker: VueGoogleMaps.Marker,
    GmapAutocomplete: VueGoogleMaps.Autocomplete,
  },
  data() {
    return {
      isSubmissionLoading: false,
      center: { lat: 24.7136, lng: 46.6753 },
      zoom: 13,
      marker: { position: null, details: null },
      geocoder: null,
      addressText: '',
      addressType: 'other',
      otherType: '',
      autocompleteOptions: { fields: ['formatted_address', 'geometry', 'address_components'] },
    }
  },
  mounted() {
    if (this.$gmapApiPromiseLazy) {
      this.$gmapApiPromiseLazy().then(() => {
        this.geocoder = new window.google.maps.Geocoder()
        this.apiReady = true
        this.tryGetUserLocation()
      })
    } else {
      if (window.google && window.google.maps) {
        this.geocoder = new window.google.maps.Geocoder()
      }
      this.tryGetUserLocation()
    }
  },
  methods: {

     onInput(e) {
    this.addressText = e.target.value || '';
  },
    tryGetUserLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          const lat = pos.coords.latitude
          const lng = pos.coords.longitude
          this.center = { lat, lng }
          this.marker.position = { lat, lng }
          this.reverseGeocode(lat, lng)
        })
      }
    },
    useMyLocation() {
      this.tryGetUserLocation()
    },
    onMapClick(e) {
      const lat = e.latLng.lat()
      const lng = e.latLng.lng()
      this.marker.position = { lat, lng }
      this.center = { lat, lng }
      this.reverseGeocode(lat, lng)
    },
    reverseGeocode(lat, lng) {
      if (!this.geocoder) return
      this.geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          this.marker.details = results[0]
          this.addressText = results[0].formatted_address
        }
      })
    },
    onPlaceChanged(place) {
      const p = place || (this.$refs.autocomplete && this.$refs.autocomplete.getPlace && this.$refs.autocomplete.getPlace()) || null
      const target = p || arguments[0]
      const geometry = target && target.geometry
      if (geometry && geometry.location) {
        const lat = geometry.location.lat()
        const lng = geometry.location.lng()
        this.center = { lat, lng }
        this.marker.position = { lat, lng }
        this.marker.details = target
        this.addressText = target.formatted_address || this.addressText
      }
    },
    getComponent(components, type) {
      const comp = (components || []).find(c => (c.types || []).includes(type))
      return (comp && comp.long_name) || ''
    },
    buildAddressPayload() {
      const position = this.marker.position || {}
      const place = this.marker.details || {}
      const comps = place.address_components || []

      const city = this.getComponent(comps, 'locality')
        || this.getComponent(comps, 'administrative_area_level_2')
        || this.getComponent(comps, 'sublocality')
        || ''

      const state = this.getComponent(comps, 'administrative_area_level_1') || ''
      const country = this.getComponent(comps, 'country') || ''
      const route = this.getComponent(comps, 'route') || ''
      const streetNumber = this.getComponent(comps, 'street_number') || ''
      // Build street with multiple fallbacks when route is missing
      let street = [route, streetNumber].filter(Boolean).join(' ').trim()
      if (!street) {
        const premise = this.getComponent(comps, 'premise')
        const subpremise = this.getComponent(comps, 'subpremise')
        const neighborhood = this.getComponent(comps, 'neighborhood')
        const sublocality = this.getComponent(comps, 'sublocality')
        const adminLevel3 = this.getComponent(comps, 'administrative_area_level_3')
        const firstLine = (place.formatted_address || this.addressText || '').split(',')[0]
        street = [premise, subpremise, neighborhood, sublocality, adminLevel3, firstLine]
          .find(Boolean) || ''
      }

      const addressName = this.addressType === 'other'
        ? (this.otherType || city || 'Address')
        : (this.addressType.charAt(0).toUpperCase() + this.addressType.slice(1))
      
      const postalCode = this.getComponent(comps, 'postal_code') || ''

      return {
        ADDRESS: place.formatted_address || this.addressText || '',
        ADDRESS_NAME: addressName,
        CITY: city,
        COUNTRY: country,
        LATITUDE: position.lat,
        LONGITUDE: position.lng,
        STATE: state,
        STREET: street || route || '',
        POSTAL_CODE: postalCode
      }
    },
    confirmLocation() {
      // if (!this.marker.position) return
         if (!this.marker.position) {
        this.isSubmissionLoading = false;
        return;
      }
      this.isSubmissionLoading = true;
      const payload = this.buildAddressPayload()
      EPharmacyService.createUserAddress(payload).then((resp) => {
        const { status } = resp.data || {}
        if (status) {
          this.successToast && this.successToast(this.$t('addressCreatedSuccessfully'))
          this.$emit('confirm', payload)
          
          // Check if we need to return to create ticket modal
          const query = this.$route.query;
          if (query.returnToCreateTicket === 'true') {
            // Navigate to tickets listing with query to open create ticket modal
            this.$router.push({ 
              name: 'tickets Listing ', 
              query: { returnToCreateTicket: 'true', ticketType: query.ticketType } 
            });
          } else {
            this.$router.back()
          }
        }
      }).finally(() => {
          this.isSubmissionLoading = false;
        });
    },
  },
}
</script>

<style lang="scss" scoped>
.select-location-map {
  position: relative;
  width: 100%;
  height: 100vh;


   .loader-section {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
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

  .map-wrapper {
    position: absolute;
    inset: 0;
  }

  .map-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .panel {
    position: absolute;
    top: 16px;
    left: 16px;
    width: 360px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    padding: 16px;

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: start;

      gap: 85px;
      font-weight: 600;
      margin-bottom: 12px;
      span{
        font-size: 16px;
      }
    }

    .back-btn {
      background: transparent;
      border: 0;
      padding: 0;
      display: inline-flex;
      align-items: center;
      .icon-dark {
        width: 9px;
         height: 16px;
        display: inline-block;
        background-color: #1C1C27;
        -webkit-mask: url('../../assets/images/pharmacy/chevron_backward.svg') no-repeat center / contain;
        mask: url('../../assets/images/pharmacy/chevron_backward.svg') no-repeat center / contain;
      }

    }

    .field {
      margin-bottom: 10px;

      input {
        width: 100%;
        height: 42px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 0 12px;
        outline: none;
      }

      &.search {
        display: flex;
        align-items: center;
        gap: 8px;

        .search-input {
          flex: 1;

          input {
            width: 100%;
          }
        }
      }
    }

    .loc-btn {
      width: 42px;
      height: 42px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .hint {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 12px;
      margin-bottom: 12px;
    }

    .address-type {
      .title {
        font-size: 16px;
        color: #090909;
        font-weight: 400;
        margin-bottom: 8px;
      }

      .types {
        display: flex;
        gap: 8px;

        &.radio-content {
          font-size: 14px;
          font-weight: 400;

          .pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 8px 12px;
            background-color: #FFFFFF;
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            cursor: pointer;
            user-select: none;
            width:103px;

            input[type='radio'] {
              appearance: none;
              width: 16px;
              height: 16px;
              border: 2px solid #cbd5e1;
              border-radius: 50%;
              display: inline-grid;
              place-content: center;
              background: #fff;
            }
            input[type='radio']::before {
              content: '';
              width: 8px;
              height: 8px;
              border-radius: 50%;
              transform: scale(0);
              transition: transform 0.12s ease-in-out;
              background-color: #6AB654;
            }
            input[type='radio']:checked { border-color: #6AB654; }
            input[type='radio']:checked::before { transform: scale(1); }
            span { font-size: 14px; font-weight: 400;margin-top:-2px }
          }
          .pill.active { border-color: #6AB654;            border: 1px solid #6AB654;
 }
          .pill.active span { color: #6AB654; }
        }
      }
    }

    .confirm {
      width: 100%;
      height: 44px;
      border: 0;
      border-radius: 8px;
      background: #12374b;
      color: #fff;
      font-weight: 600;
      margin-top: 8px;
    }
  }

  @media (max-width: 480px) {
    .panel {
      width: calc(100% - 24px);
      left: 12px;
      right: 12px;
    }
  }
}
</style>




     <!-- <div class="field">
        <input
          :placeholder="$t('address') || $t('profile.address')"
          v-model="addressText"
          disabled
        />
      </div> -->
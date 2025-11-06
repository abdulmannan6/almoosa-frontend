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
          <!-- <img src="../../assets/images/pharmacy/left-arrow.svg" alt="" /> -->
        </button>
        <span>{{ $t('addShippingAddress') || 'Add Shipping Address' }}</span>
      </div>

      <div class="field search">
        <GmapAutocomplete
          class="search-input"
          :options="autocompleteOptions"
          @place_changed="onPlaceChanged"
          ref="autocomplete"
        >
          <img src="../../assets/images/header/white-search.svg" />
          <input :placeholder="$t('searchLocation') || 'Search Location'" />
        </GmapAutocomplete>
        <button class="loc-btn" @click="useMyLocation">
                 <img src="../../assets/images/pharmacy/gps.svg" alt="" />

        </button>
      </div>

      <div class="hint">
        <img src="../../assets/images/pharmacy/green-location.svg" alt="" />
        <span>{{ $t('searchOrMovePin') || 'Search or move pin to change the location' }}</span>
      </div>

      <div class="address-type">
        <div class="title">{{ $t('addressType') || 'Address type' }}</div>
        <div class="types radio-content">
          <label class="pill">
            <input type="radio" value="home" v-model="addressType" />
            <span>{{ $t('home') || 'Home' }}</span>
          </label>
          <label class="pill">
            <input type="radio" value="work" v-model="addressType" />
            <span>{{ $t('work') || 'Work' }}</span>
          </label>
          <label class="pill">
            <input type="radio" value="other" v-model="addressType" />
            <span>{{ $t('other') || 'Other' }}</span>
          </label>
        </div>
      </div>

      <div class="field">
        <input
          :placeholder="$t('enterTheAddressType') || 'Enter the address type'"
          v-model="otherType"
          :disabled="addressType !== 'other'"
        />
      </div>

      <div class="field">
        <input
          :placeholder="$t('address') || $t('profile.address') || 'Address'"
          v-model="addressText"
          disabled
        />
      </div>

      <button class="confirm" @click="confirmLocation">
        {{ $t('confirmLocation') || 'Confirm Location' }}
      </button>
    </div>
  </div>
</template>

<script>
import * as VueGoogleMaps from 'vue2-google-maps'

export default {
  name: 'select-location-map',
  components: {
    GmapMap: VueGoogleMaps.Map,
    GmapMarker: VueGoogleMaps.Marker,
    GmapAutocomplete: VueGoogleMaps.Autocomplete,
  },
  data() {
    return {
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
        this.addressText = target.formatted_address || this.addressText
      }
    },
    confirmLocation() {
      if (!this.marker.position) return
      const payload = {
        address: this.addressText,
        lat: this.marker.position.lat,
        lng: this.marker.position.lng,
        type: this.addressType === 'other' ? (this.otherType || 'other') : this.addressType,
        place: this.marker.details,
      }
      this.$emit('confirm', payload)
      this.$router.back()
    },
  },
}
</script>

<style lang="scss" scoped>
.select-location-map {
  position: relative;
  width: 100%;
  height: 100vh;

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
      gap: 8px;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .back-btn {
      background: transparent;
      border: 0;
      padding: 0;
      display: inline-flex;
      align-items: center;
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
        font-size: 12px;
        color: #334155;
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
            border: 1px solid #cbd5e1;
            border-radius: 999px;
            cursor: pointer;
            user-select: none;

            input { accent-color: #16a34a; }
            span { font-size: 14px; font-weight: 400; }
          }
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
<template>
    <div class="select-location-map">
        <div class="map-wrapper">
            <div class="map-canvas">
                <GmapMap :center="center" :zoom="zoom" map-type-id="roadmap" :options="{ fullscreenControl: false }"
                    style="display:block; width: 100%; height: 100%" @click="onMapClick">
                    <GmapMarker v-if="marker.position" :position="marker.position" />
                </GmapMap>
            </div>
        </div>

        <div class="panel">
            <div class="panel-header">
                <button class="back-btn" @click="$router.back()"></button>
                <span>{{ $t('selectBranch') || 'Select Branch' }}</span>
            </div>

            <div class="legend">
                <div class="pill available"><span class="dot"></span>{{ $t('available') || 'Available' }}</div>
                <div class="pill partial"><span class="dot"></span>{{ $t('partiallyAvailable') || 'Partially Available' }}</div>
                <div class="pill out"><span class="dot"></span>{{ $t('outOfStock') || 'Out of stock' }}</div>
            </div>

            <div class="section-title">{{ $t('selectPickupStore') || 'Select Pickup store' }}</div>
            <div class="section-sub">{{ $t('choosePharmacyFromListOrMap') || 'Choose a pharmacy from the list below or from the map' }}</div>

            <div class="store-list">
                <label v-for="store in branches" :key="store.id" class="store-card"
                    :class="{ selected: selectedBranchId === store.id }">
                    <div class="store-top">
                        <input class="sr-only" type="radio" name="branch" :value="store.id"
                            v-model="selectedBranchId" />
                        <div class="select-dot" :class="{ active: selectedBranchId === store.id }">
                            <span class="tick" v-if="selectedBranchId === store.id">✓</span>
                        </div>
                        <div class="distance">{{ store.distance }} km</div>
                        <div v-if="store.nearest" class="nearest">{{ $t('nearestToYou') || 'Nearest to you' }}</div>
                        <div class="status" :class="store.status">
                            <span class="dot"></span>
                            <span>{{ statusLabel(store.status) }}</span>
                        </div>
                    </div>
                    <div class="store-name">{{ store.name }}</div>
                    <div class="store-meta">
                        <!-- <img class="clock" src="../../assets/images/pharmacy/clock" alt="" /> -->
                        <span>{{ store.timings }}</span>
                        <span class="days">{{ store.days }}</span>
                    </div>
                    <div class="actions">
                        <button type="button" class="view-products">
                            {{ $t('viewProducts') || 'View Products' }}
                            <span class="caret">▾</span>
                        </button>
                    </div>
                </label>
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
    name: 'map-order',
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
            branches: [
                { id: 1, distance: 0.62, nearest: true, status: 'partial', name: 'Al Yahya District - Dhahran Rd - Before Jarir Bookstore - Hofuf', timings: '7:00 A.M - 3:00 A.M', days: 'Mon - Fri' },
                { id: 2, distance: 3.62, nearest: false, status: 'available', name: 'Al Yahya District - Dhahran Rd - Before Jarir Bookstore - Hofuf', timings: '7:00 A.M - 3:00 A.M', days: 'Mon - Fri' },
                { id: 3, distance: 2.62, nearest: false, status: 'out', name: 'Al Yahya District - Dhahran Rd - Before Jarir Bookstore - Hofuf', timings: '7:00 A.M - 3:00 A.M', days: 'Mon - Fri' },
            ],
            selectedBranchId: 1,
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
                branchId: this.selectedBranchId,
            }
            this.$emit('confirm', payload)
            this.$router.back()
        },
        statusLabel(status) {
            if (status === 'available') return this.$t('available') || 'Available'
            if (status === 'partial') return this.$t('partiallyAvailable') || 'Partially Available'
            return this.$t('outOfStock') || 'Out of Stock'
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
        width: 492px;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        padding: 16px;
        max-height: calc(100vh - 32px);
        overflow: auto;

        .panel-header {
            display: flex;
            align-items: center;
            justify-content: start;
            gap: 175px;
            font-weight: 600;
            margin-bottom: 12px;
        }

        .legend {
            display: flex;
            gap: 30px;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            margin-bottom: 12px;
            padding: 8px 12px;
            background: #f8fafc;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            box-shadow: 0 1px 0 rgba(0, 0, 0, 0.03);

            .pill {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                font-size: 13px;
                color: #0f172a;

                .dot {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    display: inline-block;
                }

                &.available .dot {
                    background: #16a34a;
                }

                &.partial .dot {
                    background: #f59e0b;
                }

                &.out .dot {
                    background: #ef4444;
                }
            }
        }

        .section-title {
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 4px;
        }

        .section-sub {
            color: #64748b;
            font-size: 13px;
            margin-bottom: 12px;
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

        .store-list {
            display: grid;
            gap: 10px;
            margin-bottom: 12px;
        }

        .store-card {
            display: block;
            padding: 12px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            background: #fff;
            box-shadow: 0 1px 2px rgba(0, 0, 0, .04);

            &.selected {
                border-color: rgba(34, 197, 94, 0.45);
                box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.08);
            }
        }

        .store-top {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;

            .sr-only {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                white-space: nowrap;
                border: 0;
            }

            .select-dot {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: 2px solid #e2e8f0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                background: #fff;
            }

            .select-dot.active {
                background: #16a34a;
                border-color: #16a34a;
                color: #fff;
            }

            .tick {
                font-size: 16px;
                line-height: 1;
            }

            .distance {
                font-weight: 700;
                color: #0f172a;
                margin-left: 4px;
            }

            .nearest {
                margin-left: 6px;
                font-size: 12px;
                color: #16a34a;
                font-weight: 700;
            }

            .status {
                margin-left: auto;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 4px 10px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 700;
                background: #fff;
            }

            .status .dot {
                width: 10px;
                height: 10px;
                border-radius: 50%;
            }

            .status.available {
                color: #065f46;
                border: 2px solid #16a34a;
            }

            .status.available .dot {
                background: #16a34a;
            }

            .status.partial {
                color: #92400e;
                border: 2px solid #f59e0b;
            }

            .status.partial .dot {
                background: #f59e0b;
            }

            .status.out {
                color: #991b1b;
                border: 2px solid #ef4444;
            }

            .status.out .dot {
                background: #ef4444;
            }

        }

        .store-name {
            font-weight: 500;
            font-size: 16px;
            color: #0f172a;
            margin-bottom: 6px;
        }

        .store-meta {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #64748b;
            font-size: 12px;
        }

        .store-meta .days {
            margin-left: 8px;
        }

        .clock {
            width: 16px;
            height: 16px;
        }

        .actions {
            display: flex;
            justify-content: flex-end;
            margin-top: 8px;
        }

        .view-products {
            background: #6AB654;
            color: #fff;
            border: 0;
            border-radius: 8px;
            padding: 6px 10px;
            font-weight: 400;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
        }

        .view-products .caret {
            opacity: .9;
        }

        .confirm {
            position: sticky;
            bottom: 0;
            width: 100%;
            height: 48px;
            border: 0;
            border-radius: 10px;
            background: #12374b;
            color: #fff;
            font-weight: 700;
            margin-top: 12px;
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
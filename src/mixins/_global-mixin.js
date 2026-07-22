import { mapActions, mapGetters } from 'vuex';
import { appointmentService, userService } from '../services';
import { axios } from '../services/axios';
import { APP_LANGUAGES, DELIVERY_TYPES } from '../constants/epharmacy';
import constants from '../constants/constants';

export default {
    data() {
        return {
            restartEnabled: false,
            checkRoleFromUser: false,
            browserTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            isWebView: false
        }
    },
    computed: {
        ...mapGetters("user", ["getUserRole", "getUserInfo", "getIsGuest", "getLoading"]),
        ...mapGetters("appointment", ["getSelectedAppointment"]),
        ...mapGetters("pharmacy", ["openAuthDialog", 'showCustomLoader', 'openOrderModeDialog', 'openStockComparisonDialog']),
        isDoctor() {
            let roleLS = this.getLSRole();
            let roleS = this.getUserRole;
            return (roleLS == 4 || (roleS && roleS.includes('doc')))
        },
        currentAppLang() {
            return this.$i18n.locale;
        },
        isEligibleForFreeAppt() {
            let isElligible = null;
            let promos = this.getUserInfo.first_free_promo;

            if (!promos) return isElligible;

            promos.forEach(item => {
                if (item.status == "pending" && !item.appointment_id) {
                    isElligible = item
                }
            })

            return isElligible;
        },
        isEligibleForCancelFreeAppt() {
            let isElligible = null;
            let promos = this.getUserInfo.first_free_promo;

            if (!promos) return isElligible;

            promos.forEach(item => {
                if (item.status == "completed" && item.appointment_id) {
                    isElligible = item
                }
            })

            return isElligible;
        },
        isUserAuthenticated() {
            return userService.isAuthenticatedUser();
        },
    },
    mounted() {
        this.moment.locale(this.$i18n.locale)
        this.checkWebView();
    },
    watch: {
        "$i18n.locale": function (val) {
            this.moment.locale(val)
        },
        "$route": function (val) {
            this.checkWebView();
        }
    },
    methods: {
        ...mapActions("appointment", ["setSelectedAppointment"]),
        ...mapActions("pharmacy", ["setOpenAuthDialog", 'setShowCustomLoader', 'setOpenOrderModeDialog', 'setOpenStockComparisonDialog']),
        checkWebView() {
            this.isWebView = this.$route.meta.webview;
        },

        //  getting device offset
        getDeviceOffset() {
            return -new Date().getTimezoneOffset();
        },
        getLSRole() {
            if (!userService.isAuthenticatedUser()) {
                return userService.getRole();
            } else {
                return (this.checkRoleFromUser ? userService.getUserRole() : userService.getRole())
            }
        },
        // formatProductPrice(num) {
        //     try {
        //         const numberToReturn = (num ? +num : 0).toFixed(2);
        //         return numberToReturn
        //     } catch (error) {
        //         return 0;
        //     }
        // },
        formatProductPrice: function (num) {
            try {
                var number = num ? Number(num) : 0;

                var rounded = Math.round((number + 0.0000001) * 100) / 100;

                return rounded.toFixed(2);
            } catch (error) {
                return "0.00";
            }
        },
         formatProductPriceToOne(num) {
            try {
                const numberToReturn = (num ? +num : 0).toFixed(1);
                return numberToReturn
            } catch (error) {
                return 0;
            }
        },
        toggleAuthDialog(routeToNavigate, q = null) {
            const query = q || { ...this.$route.query };
            if (routeToNavigate) {
                query['routeToNavigate'] = routeToNavigate;
                this.$router.push({ name: this.$route.name, query })
            }
            this.setOpenAuthDialog(!this.openAuthDialog);
        },
        getImageUrl(profile) {
            let path = '/profile.png'
            let getPathFromUrl = (url) => {
                let urlParts = url.split('/');
                let lastPart = urlParts[urlParts.length - 1];
                if (lastPart.includes('.')) {
                    return url;
                }
                return path;
            }

            if (profile == null)
                return path;
            else if (typeof profile == 'string')
                path = getPathFromUrl(profile);
            else if (profile.path)
                path = process.env.VUE_APP_SERVER + profile.path;
            else if (profile.photo && profile.photo.path)
                path = process.env.VUE_APP_SERVER + profile.photo.path;
            else if (profile.profile_photo_url)
                path = getPathFromUrl(profile.profile_photo_url)
            return path
        },
        getPharmacyImageUrl(url) {
            let path = url;
            if (typeof url === 'string' && !url.includes('http')) {
                path = encodeURI(process.env.VUE_APP_SERVER + url);
            }

            return path;
        },
        getLocaleKey: function (key, enLocale = "", arLocale = "_ar", wordCase = "camel") {
            let postKey = this.$i18n.locale == "ar" ? arLocale : enLocale;
            if (wordCase == "upper") {
                postKey = postKey.toUpperCase();
            } else if (wordCase == "lower") {
                postKey = postKey.toLowerCase();
            }
            return key + postKey;
        },
        numberOnly(number, input) {
            /**
             * @param {string} number
             * @param {string} input
             * @returns {number}
             * @description
             * 1. if input is not a number, return the number without the last character
             * 2. if input is a number, return the number
             * 3. if input is a number and the number is not a number, return the number by removing all non-numbers
             * 4. if input is a number and getLocalthe number is a number, return the number
             * 5. if input is not a number and the number is not a number, return the number by removing all non-numbers
             * 6. if input is not a number and the number is a number, return the number
             */
            if (isNaN(input) || input == ' ') {
                return number.replace(/[^0-9]/g, "");
            } else {
                return number;
            }
        },
        phoneNumberCharactersOnly(number, input) {
            /**
             * @param {string} number
             * @param {string} input
             * @returns {number}
             * @description
             * 1. if input is a telephone number of saudi format, return the number
             * 2. if input is not a telephone number of saudi format, return the number without valid characters
             */
            if (input.data == ' ' || input.type == "input" && !((0 <= input.data && input.data <= 9) || input.data == "+")) {
                return number.replace(/[^0-9+]/g, "");
            } else {
                return number;
            }
        },
        alphabetsOnly(string) {
            /**
             * @param {string} string
             * @returns {string}
             */
            let regex = this.currentAppLang == "en" ? /[^a-zA-Z ]/g : /[^ء-ي ]/g;
            return string.replace(regex, "");
        },

        confirmModal(title, confirmText, cancelText) {
            return this.$swal({
                text: this.$t(title) || this.$t('areYouSure'),
                type: 'question',
                showCancelButton: true,
                confirmButtonText: this.$t(confirmText) || this.$t("ok"),
                confirmButtonColor: "#4466f2",
                cancelButtonText: this.$t(cancelText) || this.$t("cancel"),
                cancelButtonColor: "#4466f2",
            });
        },
        infoModal(title) {
            return this.$swal({
                text: this.$t(title),
                type: 'info',
                showCancelButton: true,
                confirmButtonText: this.$t("ok"),
                confirmButtonColor: "#4466f2",
            });
        },
        successModal(title, text, confirmText) {
            return this.$swal({
                title: title || this.$t('changesDone'),
                text: text || this.$t('changesDone'),
                type: 'success',
                confirmButtonText: confirmText || this.$t("ok"),
                confirmButtonColor: "#4466f2",
            });
        },
        confirmIconModal(title, text, icon = 'm-check', confirmText = this.$t("ok"), cancelText = this.$t("cancel"), customClass = "") {
            const imagePath = require("../assets/images/" + icon + ".svg")
            return this.$swal({
                title: title || this.$t('areYouSure'),
                text: text || this.$t('areYouSure'),
                showCancelButton: true,
                confirmButtonText: confirmText,
                confirmButtonColor: "#4466f2",
                cancelButtonText: cancelText,
                cancelButtonColor: "#4466f2",
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding theme-action-button ' + customClass,
                }
            });
        },
        htmlModal(html, title, confirmText, cancelText) {
            return this.$swal({
                title: title || this.$t('service_and_packages_terms'),
                html: this.$sanitize(html),
                showCancelButton: true,
                confirmButtonText: confirmText || this.$t("accept"),
                confirmButtonColor: "#4466f2",
                cancelButtonText: cancelText || this.$t("cancel"),
                cancelButtonColor: "#4466f2",
                customClass: {
                    container: "wide-modal",
                    popup: "cmsText cmsSwalContainer",
                }
            });
        },
        ratingIconModal(title, text, icon, confirmText, cancelText, doctorRatingPayload) {
            if (this.isDoctor) {
                this.navigateTo('default');
                return;
            }
            const imagePath = require("../assets/images/" + (icon || 'm-check') + ".svg");
            let selectedRating = null;
            let innerHTML = `
                            <div class="swal-title">${text}</div>
                            <div class="rating-container">
                                <div class="fa fa-star star"></div>
                                <div class="fa fa-star star"></div>
                                <div class="fa fa-star star"></div>
                                <div class="fa fa-star star"></div>
                                <div class="fa fa-star star"></div>
                            </div>
                            `;
            return this.$swal({
                title: title || this.$t('areYouSure'),
                text: text || this.$t('areYouSure'),
                showCancelButton: true,
                confirmButtonText: confirmText || this.$t("ok"),
                confirmButtonColor: "#4466f2",
                cancelButtonText: cancelText || this.$t("cancel"),
                cancelButtonColor: "#4466f2",
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding theme-action-button',
                },
                html: this.$sanitize(innerHTML),
                onBeforeOpen: () => {
                    const ratings = document.getElementsByClassName('star')
                    Object.values(ratings).forEach((rating, index) => {
                        rating.addEventListener('click', () => {
                            for (const element of ratings) {
                                element.classList.remove('active')
                            }
                            for (let i = 0; i <= index; i++) {
                                ratings[i].classList.add('active')
                            }
                            selectedRating = index + 1;
                        })
                    })
                },
                preConfirm: () => {
                    if (selectedRating == null) {
                        this.$swal.showValidationMessage(
                            this.$t('rating.error')
                        )
                        return selectedRating != null
                    } else {
                        let success = false;
                        appointmentService.ratePhysician({ ...doctorRatingPayload, rating_value: selectedRating }).then(
                            (response) => {
                                if (response.data.status) {
                                    success = true;
                                    this.successToast(this.$t('rating.submitted'));
                                    this.$swal.close();
                                } else {
                                    this.failureToast(response.data.message);
                                }
                            },
                            (err) => {
                                this.failureToast(err.response && err.response.data.message);
                            }
                        );
                        return success && selectedRating != null && selectedRating
                    }
                },
            });
        },
        ratingIconCommentModal(title, text, icon, confirmText, cancelText, doctorRatingPayload, doctorNamePayload) {
            if (this.isDoctor) {
                this.navigateTo('default');
                return;
            }
            console.log("Doctor Name Payload in Mixins:", doctorNamePayload);

            const imagePath = require("../assets/images/" + (icon || 'm-check') + ".svg");
            let selectedRating = null;
            let comment = "";
            const doctorName = doctorNamePayload[this.$i18n.locale] || doctorNamePayload.en;
            const textWithDoctor = text.replace('{doctorName}', doctorName);

            let innerHTML = `
            <div style="text-align: center; class="swal-title">
                ${textWithDoctor}
            </div>

                <div class="rating-container">
                    <div class="fa fa-star star"></div>
                    <div class="fa fa-star star"></div>
                    <div class="fa fa-star star"></div>
                    <div class="fa fa-star star"></div>
                    <div class="fa fa-star star"></div>
                </div>
                <textarea id="rating-comment" class="swal2-textarea" 
                    placeholder="${this.$t('rating.enterComment')}" 
                    style="margin-top: 15px; width: 100%; resize: none; border-radius: 10px; border: 1px solid #ccc; padding: 8px; font-size: 18px;"></textarea>
            `;

            return this.$swal({
                title: title || this.$t('rateAndComment'),
                text: text || this.$t('pleaseRateAndComment'),
                showCancelButton: true,
                confirmButtonText: this.$t("submit"),
                confirmButtonColor: "#4466f2",
                cancelButtonText: this.$t("skip"),
                cancelButtonColor: "#4466f2",
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding theme-action-button',
                },
                html: innerHTML,
                onBeforeOpen: () => {
                    const ratings = document.getElementsByClassName('star');
                    Object.values(ratings).forEach((rating, index) => {
                        rating.addEventListener('click', () => {
                            for (const element of ratings) {
                                element.classList.remove('active');
                            }
                            for (let i = 0; i <= index; i++) {
                                ratings[i].classList.add('active');
                            }
                            selectedRating = index + 1;
                        });
                    });
                },
                preConfirm: () => {
                    comment = document.getElementById('rating-comment').value.trim() || '';

                    if (selectedRating == null) {
                        this.$swal.showValidationMessage(this.$t('rating.error'));
                        return false;
                    }

                    if (!comment) {
                        this.$swal.showValidationMessage(this.$t('rating.commentRequired'));
                        return false;
                    }

                    return appointmentService.ratePhysician({
                        ...doctorRatingPayload,
                        rating_value: selectedRating,
                        rating_comment: comment,
                    }).then((response) => {
                        console.log("Rating response:", response);
                        if (response.data.status) {
                            this.successToast(this.$t('rating.submitted'));
                            return true;
                        } else {
                            this.failureToast(response.data.message);
                            return false;
                        }
                    }).catch((err) => {
                        this.failureToast(err.response && err.response.data.message);
                        return false;
                    });
                },
            }).then((result) => {
                console.log("Modal result:", result);
                if (result.dismiss) {
                    appointmentService.skipCompletedAppointment({
                        appointment_id: doctorRatingPayload.appointment_id,
                        user_id: this.getUserInfo.id,
                    })
                        .then((response) => {
                            console.log('Skip API response:', response.data);
                            if (response.data.status) {
                                this.successToast(this.$t('rating.skipped'));
                            } else {
                                this.failureToast(response.data.message);
                            }
                        })
                        .catch((err) => {
                            console.error('Skip API error:', err);
                            this.failureToast(err.response.data.message || 'Something went wrong');
                        });
                }
            });
        },

        inputIconModal(title, text, icon = 'm-check', type = 'text', confirmText = this.$t("ok"), cancelText = this.$t("cancel"), preConfirm = true, preConfirmText = this.$t("promotions.invalidPromo")) {
            const imagePath = require("../assets/images/" + icon + ".svg")
            return this.$swal({
                input: type,
                inputPlaceholder: text,
                title: title || this.$t('areYouSure'),
                showCancelButton: true,
                confirmButtonText: confirmText,
                confirmButtonColor: "#4466f2",
                cancelButtonText: cancelText,
                cancelButtonColor: "#4466f2",
                preConfirm: (inputVal) => {
                    if (!preConfirm) return true;
                    let trimInputVal = (inputVal + "").trim();
                    let isValidInput = trimInputVal != '';
                    if (!isValidInput) {
                        this.$swal.showValidationMessage(
                            preConfirmText
                        )
                    }

                    return isValidInput && trimInputVal;
                },
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding theme-action-button',
                }
            });
        },
        successIconModal(title, text, icon = 'm-check', confirmText = this.$t("ok")) {
            const imagePath = require("../assets/images/" + icon + ".svg")
            return this.$swal({
                title: title || this.$t('changesDone'),
                text: text || this.$t('changesDone'),
                confirmButtonText: confirmText,
                confirmButtonColor: "#4466f2",
                showConfirmButton: true, // ✅ Ensure confirm button exists
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding',
                }
            });
        },
        successIconListModal(title, text, icon = 'm-check', confirmText = this.$t("ok")) {
            const imagePath = require("../assets/images/" + icon + ".svg")
            return this.$swal({
                title: title || this.$t('changesDone'),
                html: this.$sanitize(text) || this.$t('changesDone'),
                confirmButtonText: confirmText,
                confirmButtonColor: "#4466f2",
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding',
                }
            });
        },
        failureModal(title, confirmText) {
            this.$swal({
                text: title || this.$t('error.somethingWentWrong'),
                type: 'error',
                confirmButtonText: confirmText || this.$t("ok"),
                confirmButtonColor: "#4466f2"
            });
        },
        failureIconModal(title, text, icon = 'm-payment-failure', confirmText = this.$t("ok"), customClass = "") {
            const imagePath = require("../assets/images/" + icon + ".svg")
            this.$swal({
                title: title || this.$t('error.somethingWentWrong'),
                text: text || this.$t('error.somethingWentWrong'),
                confirmButtonText: confirmText,
                confirmButtonColor: "#4466f2",
                imageUrl: imagePath,
                customClass: {
                    container: 'swal-custom-icon-top-padding ' + customClass,
                }
            });
        },
        successToast(message) {
            this.$toasted.show(message || this.$t("success"), {
                theme: "bubble",
                position: "top-right",
                type: "success",
                duration: 5000,
            });
        },
        warningToast(message) {
            this.$toasted.show(message || this.$t("success"), {
                theme: "bubble",
                position: "top-right",
                type: "warning",
                duration: 5000,
            });
        },
        failureToast(message) {
            this.$toasted.show(message || this.$t("error.somethingWentWrong"), {
                theme: "bubble",
                position: "top-right",
                type: "error",
                duration: 5000,
            });
        },
        setLoadingState(state) {
            this.$store.dispatch('user/setLoading', state);
        },
        download(url) {
            userService.downloadFile(url);
        },
        navigateBack() {
            this.$router.go(-1);
        },
        navigateTo(name, params = null, external = false) {
            if (external) {
                window.open(name, '_blank')
                return;
            }
            if (this.$route.name == name && this.isEqual(this.$route.params, params)) {
                return;
            }
            let obj = { name };
            if (params) {
                obj.params = params
            }
            this.$router.push(obj);
        },
        createRoomId(appointment_id, doctor_id, patient_id) {
            return patient_id + "-" + doctor_id;
        },
        isEqual(obj1, obj2) {
            /**
             * compare obj1 and obj2 and return true if they are equal
             */

            if (obj1 == obj2 || !obj1 || !obj2) {
                return true;
            }

            // Create arrays of property names
            let aProps = Object.getOwnPropertyNames(obj1);
            let bProps = Object.getOwnPropertyNames(obj2);

            // If number of properties is different,
            // objects are not equivalent
            if (aProps.length != bProps.length) {
                return false;
            }

            for (let i = 0; i < aProps.length; i++) {
                let propName = aProps[i];

                // If values of same property are not equal,
                // objects are not equivalent
                if (obj1[propName] !== obj2[propName]) {
                    return false;
                }
            }

            // If we made it this far, objects
            // are considered equivalent
            return true;
        },
        replaceTo(name) {
            this.$router.replace({ name })
        },
        getDate(dateString, utc = true) {
            let date = this.moment(dateString);
            if (utc) {
                date = date.utc();
            }
            if (this.moment(date).isSame(new Date(), "day")) {
                return this.$t('header.today');
            } else {
                return date.format("DD MMM");
            }
        },
        isDateTimeInFuture(dateInput, timeInput) {
            const combinedDateTime = new Date(`${dateInput}T${timeInput}`);
            const now = new Date();
            return combinedDateTime > now;
        },
        getYear(dateString, utc = true) {
            let date = this.moment(dateString);
            if (utc) {
                date = date.utc();
            }
            if (this.moment(date).isSame(new Date(), "day")) {
                return;
            } else {
                return date.format("YYYY");
            }
        },
        getTimeFromDate(date, includeAmPm = false) {
            return this.moment(date).utc().format("hh:mm" + (includeAmPm ? " A" : ""));
        },
        to12HourFormat(time24) {
            const [hourStr, minuteStr] = time24.split(':');
            let hour = parseInt(hourStr, 10);
            const minutes = minuteStr;
            const ampm = hour >= 12 ? 'PM' : 'AM';

            hour = hour % 12;
            hour = hour ? hour : 12; // 0 => 12

            return `${hour}:${minutes} ${ampm}`;
        },
        to24HourFormat(timeStr) {
            const [time, modifier] = timeStr.split(' ');
            let [hours, minutes] = time.split(':').map(Number);

            if (modifier === 'PM' && hours < 12) {
                hours += 12;
            }
            if (modifier === 'AM' && hours === 12) {
                hours = 0;
            }

            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        },
        getTimeWithSecondsFromDate(date, includeAmPm = false) {
            let format = "hh:mm:ss";
            if (includeAmPm) {
                format += " A";
            }
            return this.moment(date).utc().format(format);
        },
        removeSecondsFromTimeString(timeString, onlySplice = false, translate = true) {
            if (timeString == '--:--') {
                return '--:--';
            }
            let timeArray = timeString.split(":");
            let hh = timeArray[0];
            let mm = timeArray[1];

            let withoutSeconds = hh + ":" + mm;
            if (onlySplice) {
                if (translate) {
                    return this.translateNumber(withoutSeconds)
                }
                return withoutSeconds;
            }
            let parsedString = "";

            if (hh >= 0 && +hh < 12) {
                if (+hh == 0) {
                    hh = '12';
                }
                parsedString = hh + ":" + mm + "AM"
            } else {
                if (hh > 12) {
                    hh = hh - 12;
                }
                hh = '' + hh;
                if (hh.split("").length < 2) {
                    hh = '0' + hh
                }
                parsedString = hh + ":" + mm + "PM"
            }
            return this.translateNumber(parsedString);
        },
        getDateTimeWithoutTimezone() {
            let format = "YYYY-MM-DDTHH:mm:ss";
            let utcTimezone = ".000Z";
            let date = this.moment().format(format) + utcTimezone;
            return date;
        },
        formatTimeOnlyUTC(time) {
            return this.moment(time, "HH:mm").utc().format("HH:mm");
        },
        dateFormatter(date, format = 'MMMM Do YYYY, h:mm A', utc = false, locale, tz = this.browserTimezone) {
            if (utc) {
                return this.moment(date).tz(tz).locale(locale || this.currentAppLang).utc().format(format);
            }
            return this.moment(date).tz(tz).locale(locale || this.currentAppLang).format(format);
        },
        formatDateTime(date, utc = true) {
            return this.dateFormatter(date, 'DD/MM/YYYY hh:mm A', utc);
        },
        formatLongDayDateFromDate(date, utc = true) {
            return this.dateFormatter(date, 'dddd, MMMM DD, YYYY', utc);
        },
        removeDateTime(date) {
            return this.dateFormatter(date, "YYYY-MM-DD", false, "en")
        },
        removeDateTimeUtc(date) {
            return this.dateFormatter(date, "YYYY-MM-DD", true, "en")
        },
        formatTime(date) {
            return this.dateFormatter(date, 'hh:mm A', false, 'en');
        },
        formatDate(date) {
            return this.dateFormatter(date, "DD-MM-YYYY", false, "en")
        },
        getDateFromFormattedString(date, dateFormat = 'YYYY-MM-DD hh:mm A', format = 'DD/MM/YYYY') {
            return this.moment(date, dateFormat).format(format)
        },
        getTimeFromFormattedString(date, dateFormat = 'YYYY-MM-DD hh:mm A', format = 'hh:mm A') {
            return this.moment(date, dateFormat).format(format)
        },
        getLongMonthDayFromDate(date) {
            return this.dateFormatter(date, 'MMMM, D dddd')
        },
        getLongDateFromDate(date, utc = true) {
            return this.dateFormatter(date, 'D MMMM YYYY', utc)
        },
        getLongDateAndTimeFromDate(date, utc = false) {
            return this.dateFormatter(date, 'DD MMMM YYYY - hh:mm A', utc)
        },
        getLongDateAndTimeFromDateUtc(date) {
            return this.moment(date).locale(this.currentAppLang).utc().format('DD MMMM YYYY - hh:mm A')
        },
        getShortDateFromDate(date, separator = "-") {
            return this.dateFormatter(date, "YYYY" + separator + "MM" + separator + "DD")
        },
        formatNotificationTime(date, utc = false) {
            return this.dateFormatter(date, 'DD MMMM YYYY - hh:mm A', utc)
        },
        formatReceiptDateTime(date, utc = false) {
            return this.dateFormatter(date, 'YYYY-MM-DD HH:mm:ss', utc, "en", "Asia/Riyadh")
        },
        isDateSame(date1, date2) {
            let fdate1 = this.formatDate(new Date(date1));
            let fdate2 = this.formatDate(new Date(date2));
            return fdate1 == fdate2;
        },
        getYears(date) {
            return this.moment().diff(date, 'years')
        },
        getMonthAndYear(dateString) {
            const date = this.moment.utc(dateString);

            const month = date.format('M');
            const year = date.format('YYYY');

            return { month, year };
        },
        translateNumber(num) {
            let strNum = num + '';
            // e.g., 12:00AM
            if (this.currentAppLang == "ar") {
                let ar = '٠١٢٣٤٥٦٧٨٩'.split('');
                let en = '0123456789'.split('');
                if (strNum.includes("PM")) {
                    strNum = strNum.replace("PM", "")
                    strNum = "م" + strNum;
                }
                if (strNum.includes("AM")) {
                    strNum = strNum.replace("AM", "")
                    strNum = "ص" + strNum;
                }
                let strArray = strNum.split("");
                let translateString = "";
                strArray.forEach(character => {
                    if (en.includes(character)) {
                        translateString += ar[en.indexOf(character)]
                    } else {
                        translateString += character;
                    }
                })
                return translateString;
            }
            return strNum;
        },
        isAllowedToCall(date, start, end) {
            /**
             * @param date: date in string format with date & time
             * @param start: start time in string format with date & time
             * @param end: end time in string format with date & time
             * @returns boolean
             */

            let now = this.moment().utcOffset(0, true);
            let allowedMinutes = 60;

            let bookDateWithStartTime = this.moment(start).utc().add(-allowedMinutes, 'minutes');
            let bookDateWithEndTime = this.moment(start).utc().add(allowedMinutes, 'minutes');

            let allowedStartLimit = bookDateWithStartTime;
            let allowedEndLimit = bookDateWithEndTime;

            if (now < allowedStartLimit) {
                this.failureToast(this.$t("cantJoinCallEarly", { minutes: this.translateNumber(allowedMinutes) }));
                return false;
            } else if (now > allowedEndLimit) {
                this.failureToast(this.$t("cantJoinCallLate", { minutes: this.translateNumber(allowedMinutes) }));
                return false;
            } else {
                return true;
            }
        },
        navigateToRegister() {
            this.confirmIconModal(
                this.$t('register.modal.selectToContinue'),
                ' ',
                'm-info',
                this.$t('register.modal.iHaveMedicalFile'),
                this.$t('register.modal.iDontHaveMedicalFile'),
                'one-line-equal-width-buttons',
            ).then(res => {
                if (res.value) {
                    this.navigateTo('Register Medical File');
                } else if (res.dismiss == 'cancel') {
                    this.navigateTo('Register');
                }
            })
        },
        getFullName(user, prepend = "", inLang = '') {
            if (!user) {
                return 'N/A'
            }

            let forcedLocale = inLang == 'en' ? '' : '_ar';
            let firstNameKey = 'first_name';
            let middleNameKey = 'middle_name';
            let familyNameKey = 'family_name';

            let translatedFirstNameKey = inLang ? firstNameKey + forcedLocale : this.getLocaleKey(firstNameKey);
            let translatedMiddleNameKey = inLang ? middleNameKey + forcedLocale : this.getLocaleKey(middleNameKey);
            let translatedFamilyNameKey = inLang ? familyNameKey + forcedLocale : this.getLocaleKey(familyNameKey);

            let parseName = (name) => name ? name + " " : "";
            let fullName = parseName(user[translatedFirstNameKey]) + parseName(user[translatedMiddleNameKey]) + parseName(user[translatedFamilyNameKey]);

            if (!fullName) {
                fullName = (user.first_name) + parseName(user.middle_name) + parseName(user.family_name)
            }
            if (prepend) {
                fullName = prepend + " " + fullName.trim();
            } else {
                if (fullName && user.role_id == 4) {
                    const dr = this.$t('dr');
                    if (!fullName.includes(dr) && user.show_prefix != 0)
                        fullName = dr + " " + fullName.trim();
                }
            }
            return fullName || 'N/A';
        },
        isAPIAborted(error) {
            return axios.isCancel(error)
        },
        setBookingState() {
            let booking = userService.getBooking();
            userService.removeBooking();
            if (!booking) {
                booking = this.getSelectedAppointment;
            }
            this.setSelectedAppointment({ ...booking });

            return booking;
        },
        async doPayment() {
            let method = this.$route.params.method;
            let backLink = method == "package" ? "Services Packages List" : "Upcoming Appointment";
            let booking = this.setBookingState();
            let paymentVerifyObject = JSON.parse(
                localStorage.getItem("paymentVerifyObject")
            );
            console.log("object", paymentVerifyObject)
            console.log("tdsada", localStorage.getItem("paymentVerifyObject"));
            localStorage.removeItem("paymentVerifyObject");
            if (!paymentVerifyObject) {
                this.navigateTo("default");
                return;
            }

            try {
                let res = await appointmentService.createPayment(paymentVerifyObject)
                let response = res.data;
                if (response && response.status) {
                    if (
                        response.data.items[0].operation_status
                            .toLowerCase()
                            .includes("fail")
                    ) {
                        this.successIconModal(
                            this.$t("selectPaymentMethod.paymentFailed"),
                            response.data.items[0][
                            this.getLocaleKey("operation_message", "lower", "", "_ar")
                            ],
                            "m-payment-failure"
                        ).then(() => {
                            this.navigateTo(backLink);
                        });
                        return;
                    }
                    if (booking) {
                        this.setSelectedAppointment({ ...booking, status: 'paid' });
                    }
                    this.successIconModal(
                        this.$t("selectPaymentMethod.paymentSuccessful"),
                        this.$t("selectPaymentMethod.paymentSuccessfulText"),
                        "m-payment-success"
                    ).then(() => {
                        this.navigateTo(backLink);
                    });
                } else {
                    this.failureToast(response.message);
                }
            } catch (error) {
                if (!this.isAPIAborted(error)) this.failureToast(error.response.data && error.response.data.message);
            }
        },
        forceFullyChangeUserLanguage(lang) {
            if (!lang) {
                if (userService.getSelectedLayout()) {
                    lang = userService.getSelectedLayout() == "ltr" ? "en" : "ar";
                } else {
                    lang = this.$i18n.locale;
                }
            }
            if (lang) {
                this.$i18n.locale = lang;
                let layoutType = lang == "en" ? "ltr" : "rtl";
                this.$store.dispatch("layout/setLayoutType", layoutType);
                userService.setSelectedLayout(layoutType);
            }
        },
        setAppLanguageFromRoute() {
            this.hideBackLink = !!this.$route.meta.hideButtons;
            let lang = this.$route.query.lang;
            this.forceFullyChangeUserLanguage(lang);
        },
        async setFCMToken() {
            const messaging = await this.$messaging;
            if (messaging) {
                messaging.onTokenRefresh(async () => {
                    await this.initializeFCMToken();
                })
                await this.initializeFCMToken();
            }
        },
        async initializeFCMToken() {
            try {
                const messaging = await this.$messaging;
                if (!messaging) return;

                await messaging.deleteToken({
                    vapidKey:
                        process.env.VUE_APP_FIREBASE_VAPID_KEY,
                });
                let currentToken = await messaging.getToken({
                    vapidKey:
                        process.env.VUE_APP_FIREBASE_VAPID_KEY,
                });
                if (currentToken) {
                    userService.setFCMToken(currentToken);
                    console.log("client token");
                    console.log(currentToken);
                }
            } catch (error) {
                console.log("An error occurred while retrieving token. ", error);
            }
        },
        getFCMToken() {
            return userService.getFCMToken();
        },
        async removeFCMToken() {
            const messaging = await this.$messaging;
            if (messaging) {
                await messaging.deleteToken();
                userService.removeFCMToken();
            }
        },
        getLangSpecifiedString(engStr, arStr) {
            if (typeof engStr === 'string') {
                return document.dir === 'ltr' ? engStr : arStr;
            } else {
                return ''
            }
        },
        formatToDateOnly(dateString) {
            const date = new Date(dateString);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        },
        isAllowedToPay(appointment_time, allowedMinutes = -30) {
            let now = this.moment().utcOffset(0, true);
            let appointmentTime = this.moment(appointment_time).utc();
            let diff = now.diff(appointmentTime, 'minutes');

            return diff <= allowedMinutes;
        },
        isByPassAllowed(doctor_id, bypass_doctor_ids = constants.bypassDoctorIds) {
            let parsed_doctor_ids = bypass_doctor_ids;
            if (bypass_doctor_ids.length > 0 && bypass_doctor_ids[0] && typeof bypass_doctor_ids[0] === 'object')
                parsed_doctor_ids = bypass_doctor_ids.map(item => item.id);
            return parsed_doctor_ids.some(id => Number(id) === Number(doctor_id));
        },
        reportUrl(type, query, method = 'download') {
            return `${process.env.VUE_APP_SERVER}api/v1/medical-reports/${method}/${this.currentAppLang}/${type}?${query}`;
        },
        parseDoctorSpeciality(doctor) {
            let speciality = "N/A";
            if (doctor.default_speciality) {
                speciality = doctor.default_speciality[this.getLocaleKey("title")];
            } else if (doctor.department) {
                speciality = doctor[this.getLocaleKey("department")];
            }

            return speciality;
        },
        parseAppointmentSpeciality(appointment) {
            let speciality = "N/A";
            if (appointment.app_speciality) {
                speciality = appointment.app_speciality[this.getLocaleKey("title")];
                if (appointment.location)
                    speciality = `${speciality} (${appointment.location[this.getLocaleKey("title")]})`;
            } else if (appointment.doctor && appointment.doctor.default_speciality) {
                speciality = appointment.doctor.default_speciality[this.getLocaleKey("title")];
                if (appointment.location)
                    speciality = `${speciality} (${appointment.location[this.getLocaleKey("title")]})`;
            } else if (appointment.department) {
                speciality = appointment[this.getLocaleKey("department")];
            }

            return speciality;
        },
        triggerMarkAsReadListener(isSupport = false) {
            window.dispatchEvent(new CustomEvent('mark-as-read', { detail: { isSupport } }));
        },
        getAppLanguage() {
            return document.dir === 'ltr' ? APP_LANGUAGES.ENGLISH : APP_LANGUAGES.ARABIC;
        },
        toggleCustomLoader() {
            this.setShowCustomLoader(!this.showCustomLoader);
        },
        toggleOrderModeDialog() {
            this.setOpenOrderModeDialog(!this.openOrderModeDialog);
        },
        toggleStockComparisonDialog() {
            this.setOpenStockComparisonDialog(!this.openStockComparisonDialog);
        },
        getPersonalizeQuery(includeSummary = false) {
            let query = '';
            const orderMode = userService.getOrderMode();
            const deliveryAddress = userService.getDeliveryAddress();
            const deliveryBranch = userService.getDeliveryBranch();
            if (orderMode) {
                if (orderMode === DELIVERY_TYPES.HOME_DELIVERY) {
                    query = `?orderType=delivery`;
                    if (deliveryAddress) {
                        const { LATITUDE: lat, LONGITUDE: long } = deliveryAddress || {};
                        if (lat && long) {
                            query += `&lat=${lat}&long=${long}`;
                            if (deliveryBranch && deliveryBranch.ID) {
                                query += `&branchIds=${deliveryBranch.ID}`;
                            }
                        }
                    }
                } else if (orderMode === DELIVERY_TYPES.PICKUP) {
                    query = `?orderType=${orderMode}`;
                    if (deliveryBranch && deliveryBranch.ID) {
                        query += `&branchIds=${deliveryBranch.ID}`;
                    }
                }

                if(includeSummary) query += `&includeOrderSummary=1`
            }

            return query;
        },
        getPersonalizeBody(INCLUDE_ORDER_SUMMARY = 0) {
            const body = { INCLUDE_ORDER_SUMMARY };
            const orderMode = userService.getOrderMode();
            const deliveryAddress = userService.getDeliveryAddress();
            const branch = userService.getDeliveryBranch();
            if (orderMode) {
                body['ORDER_MODE'] = orderMode;
                if (orderMode === DELIVERY_TYPES.HOME_DELIVERY) {
                    if (deliveryAddress) {
                        const { LATITUDE: LAT, LONGITUDE: LONG } = deliveryAddress || {};
                        body['LAT'] = LAT;
                        body['LONG'] = LONG;
                        if (branch) {
                            body['BRANCH_ID'] = branch.ID;
                        }
                    }
                } else if (orderMode === DELIVERY_TYPES.PICKUP) {
                    if (branch) {
                        body['BRANCH_ID'] = branch.ID;
                    }
                }

                return body;
            }
        },
        isShippingInfoValid() {
            const orderMode = userService.getOrderMode();
            const deliveryAddress = userService.getDeliveryAddress();
            return orderMode &&
                ((orderMode === DELIVERY_TYPES.HOME_DELIVERY && deliveryAddress) ||
                    (orderMode === DELIVERY_TYPES.PICKUP))
        },
        getUserFullName(user) {
            const en = `${user.first_name || ''} ${user.middle_name || ''} ${user.family_name || ''}`
            const ar = `${user.first_name_ar || ''} ${user.middle_name_ar || ''} ${user.family_name_ar || ''}`
            return { en, ar }
        },
        getUserAvatar(user) {
            const userName = this.getUserFullName(user);
            const en = userName.en.charAt(0).toUpperCase();
            const ar = userName.ar.charAt(0).toUpperCase()
            return { en, ar }
        },
        getTimeAgo(isoTimestamp) {
            const now = new Date();
            const past = new Date(isoTimestamp);

            const diffMs = now - past;

            const minute = 60 * 1000;
            const hour = 60 * minute;
            const day = 24 * hour;
            const week = 7 * day;
            const month = 30 * day;
            const year = 365 * day;

            if (diffMs < day) {
                return 'Today';
            } else if (diffMs < week) {
                const days = Math.floor(diffMs / day);
                return `${days} day${days > 1 ? 's' : ''} ago`;
            } else if (diffMs < month) {
                const weeks = Math.floor(diffMs / week);
                return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
            } else if (diffMs < year) {
                const months = Math.floor(diffMs / month);
                return `${months} month${months > 1 ? 's' : ''} ago`;
            } else {
                const years = Math.floor(diffMs / year);
                return `${years} year${years > 1 ? 's' : ''} ago`;
            }
        },
        formatNumberToCompact(value) {

            function format(num, suffix) {
                var fixed = num.toFixed(1);
                fixed = fixed.replace(/\.0$/, '');
                return fixed + suffix;
            }

            if (value === null || value === undefined || isNaN(value)) {
                return '0';
            }

            var absValue = Math.abs(value);

            if (absValue < 1000) {
                return value.toString();
            }

            if (absValue < 1000000) {
                return format(value / 1000, 'k');
            }

            if (absValue < 1000000000) {
                return format(value / 1000000, 'M');
            }

            return format(value / 1000000000, 'B');
        },
    },
}
let getApiObject = (method, url, version = "v1", pre = null) => {
    let versionKey = version.toUpperCase();
    let envKey = 'VUE_APP_API_' + versionKey + '_BASE_URL';
    let baseUrl = pre || process.env[envKey];
    // let baseUrl = "http://192.168.100.17:3000/";
    // let baseUrl = "http://172.18.3.196:3000/";
    // baseUrl = "http://172.16.245.252:3000/";
    // baseUrl = "http://localhost:3000/";

    // this is the base url now backend using in the postman 
    // baseUrl="http://172.18.3.196:3000/api/"
    return { method, url: baseUrl + "api/" + version + "/" + url };
    // return { method, url: baseUrl + "api/" + version + "/" + url };
}

export const apiPath = {
    //Login
    login: {
        doctor: getApiObject("post", "auth/doctor/login", "v2"),
        // for rider login
        rider: getApiObject("post", "epharmacy-users/rider/login"),
        viaPassword: getApiObject("post", "auth/patient/login"),
        viaOTP: getApiObject("post", "otp/send", "v1", process.env.VUE_APP_API_V2_BASE_URL),
        verifyOTP: getApiObject("post", "otp/verify"),
        forgetpassword: getApiObject("post", "auth/user/otp"),

        resetPassword: getApiObject("post", "password/reset"),
        changePassword: getApiObject("post", "password/change")
    },

    register: {
        patient: getApiObject("post", "auth/patient/register"),
        uploadId: getApiObject("post", "mediafiles/upload"),
        getNationalities: getApiObject("get", "nationalities", 'v2'),
        getNationalitiesV1: getApiObject("get", "nationalities"),
        getDepartments: getApiObject("get", "departments"),
        medicalFile: getApiObject("post", "auth/patient/register", "v2"),
    },

    loginOtp: {
        resend: getApiObject("post", "otp/send"),
        verify: getApiObject("post", "otp/verify", "v2"),
    },

    appointment: {
        details: (appointment_id) => getApiObject("get", "appointments/" + appointment_id, "v2"),
        upcoming: (id) => getApiObject("get", "appointments/upcoming?" + id, "v2"),
        clinics: getApiObject("get", "clinics", "v2"),
        homeHealthcare: getApiObject("get", "clinics/home-health-care", "v2"),
        subspecialities: (id) => getApiObject("get", "specialities/sub/" + id, 'v2'),
        clinicsV1: getApiObject("get", "clinics"),
        queueClinics: getApiObject("get", "patient-queue/clinics"),
        searchSpecialities: (query) => getApiObject("get", "specialities/search" + query),
        specialities: (query) => getApiObject("get", "specialities/parent" + query, "v2"),
        clinicSpecialities: (query) => getApiObject("get", "specialities/search" + query, "v1"),
        specialitiesV1: getApiObject("get", "specialities"),
        symptomsSpecialitiesV1: getApiObject("get", "specialities/selected-questions"),
        findDoctors: (speciality, clinic, bookingType, currentLang) => {
            let queryString = '?';
            if (speciality) {
                queryString += "speciality_id=" + speciality;
            }
            if (clinic) {
                queryString += (queryString != "?" ? '&' : '') + "clinic_id=" + clinic;
            }
            if (bookingType) {
                queryString += (queryString != "?" ? '&' : '') + "appointment_type=" + bookingType.toUpperCase();
            }
            if (currentLang) {
                queryString += (queryString != "?" ? '&' : '') + "language=" + currentLang.toUpperCase();
            }
            if (queryString == "?") {
                queryString = '';
            }
            return getApiObject("get", "users/doctors" + queryString, "v2");
        },
        searchDoctors: (speciality, clinic, bookingType, currentLang, query, limit = 0, page = 1, from, to, date) => {
            let queryString = '';
            if (limit) {
                queryString += "?limit=" + limit + "&page=" + page;
            } else {
                queryString += "?fetch_all=true";
            }
            if (query) {
                queryString += "&query=" + query;
            }
            if (speciality) {
                queryString += "&speciality_id=" + speciality;
            }
            if (clinic) {
                queryString += "&clinic_id=" + clinic;
            }
            if (bookingType) {
                queryString += "&method=" + bookingType.toUpperCase();
            }
            if (date) {
                queryString += "&date=" + date;
            }
            if (from && to) {
                queryString += "&from_time=" + from + "&to_time=" + to;
                // queryString += `&from_time=${encodeURIComponent(from)}&to_time=${encodeURIComponent(to)}`;
            }
            return getApiObject("get", "find/doctors" + queryString);
        },
        fetchTimeslots: (doctor, date, type, location_id) => getApiObject("get", "timeslots/by-location?doctor_id=" + doctor + (date ? "&dated=" + date : '') + (type ? "&type=" + type : '') + (location_id ? "&location_id=" + location_id : ''), "v2"),
        fetchMonthAvailability: (doctor, type, location_id, month, year) => getApiObject("get", "appointments/doctor/calendar?doctor_id=" + doctor + (type ? "&appointment_type=" + type : '') + (location_id ? "&location_id=" + location_id : '') + (month ? "&month=" + month : '') + (year ? "&year=" + year : ''), "v2"),
        createAppointment: getApiObject("post", "appointments/create", "v2"),
        updateAppointment: getApiObject("post", "appointments/reschedule", "v2"),
        cancelAppointment: getApiObject("post", "appointments/cancel", "v2"),
        todayAppointment: (id) => getApiObject("get", "appointments/today?doctor_id=" + id, 'v2'),
        doctorRating: (id) => getApiObject("get", "user-ratings/summary/" + id, 'v1'),
        currentDoctorRating: (query) => getApiObject("get", "user-ratings" + query),
        queueAppointemnts: (query) => getApiObject("get", "appointments/patient/today" + query, 'v2'),
        ratePhysician: getApiObject("post", "user-ratings"),
        fetchAppointmentHistory: (patient_id, doctor_id) => getApiObject("get", "appointments/history?mrn_number=" + patient_id + "&doctor_id=" + doctor_id, "v2"),
        createPayment: getApiObject("post", "payment/confirm", "v2"),
        initializePayment: getApiObject("post", "payment/intent", "v2"),
        getInstructions: (query) => getApiObject("get", "system-settings" + query),
        getNearestAvailability: getApiObject("post", "appointments/nearest-availability", "v2"),
        getPaymentsTypes: (query) =>
            getApiObject("get", "payment/tamara/options" + query, "v1"),
        getTamaraUrl: getApiObject("post", "payment/tamara/checkout", "v1"),
        oneStepCheckout: getApiObject("post", "payment/checkout-wizard/step-one"),
        joinTeleConsultation: getApiObject("post", "tele-consultation/token"),
        ringPatient: getApiObject("post", "tele-consultation/ring"),
        getTicket: getApiObject("get", "patient-queue"),
        getStatus: getApiObject("post", "patient-queue/token/status"),
        walkinTicket: getApiObject("post", "patient-queue", "v1"),
        appointmentTicket: getApiObject("post", "patient-queue"),
        makeCheckin: getApiObject("post", "patient-queue/check-in"),
        getDepartments: (query) => getApiObject("get", "patient-queue/departments" + query),
        getCheckinDepartments: getApiObject("get", "patient-queue/departments/checkin"),
        checkinAppointment: getApiObject("post", "appointments/check-in", "v2"),
        sesionFeedback: getApiObject("post", "tele-consultation/feedback"),
        appointmentChats: (query) => getApiObject("get", "chat/inpatient-eligibility" + query, "v2"),
        fetchSurvey: (query) => getApiObject("get", "surveys/active" + query),
        submit: getApiObject("post", "surveys/submit"),
        initiateChat: getApiObject("post", "chat/initiate"),
        uploadAttachment: getApiObject("post", "chat/upload"),
        responses: (query) => getApiObject("get", "surveys/responses" + query),
        completedAppointments: (query) => getApiObject("get", "completed-appointments?" + query),
        skipCompletedAppointment: getApiObject("post", "completed-appointments/skip"),
    },

    promotions: {
        assigned: (query) => getApiObject("get", "promotions/assigned" + query, "v2"),
        apply: getApiObject("post", "promotions/apply", "v2"),
        removePromo: getApiObject("post", "promotions/clear", "v2"),
    },

    timeline: {
        sessions: (id) => getApiObject("get", "timelines?mrn_number=" + id, "v2"),
        invoiceUrl: (id) => getApiObject("get", "timelines/invoice-list?encounter_id=" + id, "v2"),
        details: (mrn, id) => getApiObject("get", "timelines/details?mrn_number=" + mrn + "&id=" + id, "v2"),
    },

    reports: {
        getAppointmentHistory: (id) => getApiObject("get", "appointments/history?mrn_number=" + id, "v2"),
        getAppointmentMedication: (id) => getApiObject("get", "appointments/with-medications?mrn_number=" + id, "v2"),
        getMedications: (id) => getApiObject("get", "medications?appointment_id=" + id + "&is_active=2", "v2"),
        getMedicationReminders: (id) => getApiObject("get", "medications?appointment_id=" + id),
        getMedicationRequest: (id) => getApiObject("get", "medication-refills?status=pending&medication_id=" + id),
        getReminderSlots: getApiObject("get", "reminder-slots"),
        updateReminder: (id) => getApiObject("patch", "medications/" + id),
        createMedication: getApiObject("post", "medications"),
        medicationRequest: getApiObject("post", "medication-refills"),
        // appointmentWithReports: (id, type) => getApiObject("get", "appointments/reports?mrn_number=" + id + "&type=" + type, "v2"),
        appointmentWithReports: (id, type) => getApiObject("get", "appointments/" + type + "/visits?mrn_number=" + id, "v2"),
        // reportsWithAppointments: (id) => getApiObject("get", "reports?appointment_id=" + id, "v2"),
        reportsWithAppointments: (id, type) => getApiObject("get", "appointments/" + type + "/bills?visit_no=" + id, "v2"),
        // renderReport: (lang, type, query) => getApiObject("get", `medical-reports/render/${lang}/${type}` + query),
        reportsWithLabAppointments: (id, type) => getApiObject("get", "medical-reports/" + type + "?report_id=" + id),
        renderNewReport: (id, type) => getApiObject("get", "medical-reports/fetch/" + type + "?report_id=" + id),
        getConfig: getApiObject("get", "medical-reports/config"),
    },

    user: {
        updateProfile: (id) => getApiObject("patch", "users/" + id, "v2"),
        updateV1Profile: (id) => getApiObject("patch", "users/" + id),
        getProfile: (profile, mrn) => getApiObject("get", "auth/" + profile + "/profile?mrn_number=" + mrn, (profile == 'doctor' ? 'v1' : "v2")),
        getDoctorProfile: (id) => getApiObject("get", "users?id=" + id),
        getProfileById: (id) => getApiObject("get", "users?id=" + id),
        getWalletAmount: (id) => getApiObject("get", "payment/wallet?mrn_number=" + id, "v2"),
        getBanner: (query) => getApiObject("get", "banner" + query),
        getServiceBaseRate: getApiObject("post", "payment/service/rate", "v2"),
        getPaymentAmount: getApiObject("post", "payment/amount", "v2"),
        changeLanguage: getApiObject("post", "user/change-language"),
        logout: getApiObject("post", "user/logout"),
        fetchNotifications: (query) => getApiObject("get", "notifications/fetch" + query),
        markAllAsRead: getApiObject("patch", "notifications/read"),
        fetchNotificationsSetting: (id) => getApiObject("get", "notification-config/" + id),
        updateNotificationSetting: (id) => getApiObject("patch", "notification-config/" + id),
        redeemLoyaltyPoints: getApiObject("post", "payment/redeem-loyalty-points", "v2"),
        getPartialPayments: (query) => getApiObject("get", "payment/partial" + query),
    },

    patient: {
        criticalCare: (query) => getApiObject("get", "reports/highcare" + query, "v2"),
        inPatients: (id) => getApiObject("get", "chat/doctor/inpatient?doctor_id=" + id, "v2"),
        dischargePatients: getApiObject("get", "chat/doctor/followup-patients", "v2"),
        patientEligibility: (query) => getApiObject("get", "chat/is-eligible-for-chat" + query, "v2"),
    },

    insurance: {
        addNew: getApiObject("post", "insurances"),
        services: (id) => getApiObject("get", "insurances/services?mrn_number=" + id, "v2"),
        fetch: (id, type) => getApiObject("get", "insurances?mrn_number=" + id + "&type=" + type + "&sort=-id", "v2"),
        fetchByLocation: (id, type, appointment_id) => getApiObject("get", "insurances/location?mrn_number=" + id + "&type=" + type + "&appointment_id=" + appointment_id + "&sort=-id", "v2"),
        fetchHospitals: getApiObject("get", "insurances/hospitals", "v2"),
    },

    healthEducation: {
        fetch: getApiObject("get", "health-education"),
        details: (id) => getApiObject("get", "health-education/" + id),
        fetchFolders: getApiObject("get", "health-education-folders/fetch"),
        articlesByFolder: (id) => getApiObject("get", "health-education-folders/fetch?folder_id=" + id),
    },

    servicesPackages: {
        fetch: getApiObject("get", "packages"),
        details: (id) => getApiObject("get", "health-education/" + id),
        fetchBookedPackges: getApiObject("get", "booked-packages/patient/booked"),
        fetchBookedPackgesByPackageId: (query) => getApiObject("get", "booked-packages/patient/booked/package" + query),
        addBookedPackageTerms: getApiObject("post", "booked-package-terms"),
        bookedPackageTermsDownloadLink: (id) => getApiObject("get", "booked-package-terms/downloadLink/" + id),
        deletePackage: (id) => getApiObject("delete", "booked-packages/" + id),
    },
    symptomsChecker: {
        postData: getApiObject("post", "sc-survey"),
        fetch: (id) => getApiObject("get", "symptoms?" + id),
        fetchAgeConditions: (id) => getApiObject("get", "symptom-options-age/speciality/" + id),
        getSymptom: (id) => getApiObject("get", "sc-survey/" + id),
    },
    familyMembers: {
        fetchRelations: getApiObject("get", "family-member-relation/get/all", "v2"),
        fetch: (query) => getApiObject("get", "family-members/get/all" + query, "v2"),
        add: getApiObject("post", "family-members/add", "v2"),
        delete: (query) => getApiObject("delete", "family-members/delete" + query, "v2"),
    },

    cmsPages: {
        fetch: (query) => getApiObject("get", "cms-content" + query),
        fetchNew: (query) => getApiObject("get", "cms-content/fetch" + query),
        cmsContentFields: (id) => getApiObject("get", "cms-content-fields/" + id),
        agreedTerms: getApiObject("post", "agreed-terms"),
    },

    freeAppointmentPromo: {
        fetchActive: (query) => getApiObject("get", "free-appointment-promo/get/active" + query),
    },

    systemConfig: {
        fetch: getApiObject("get", "dynamic-modules"),
        fetchSystemConfig: (query) => getApiObject("get", "system-settings" + query),
        encryptMrn: (mrn) => getApiObject("get", "encrypt/" + mrn),
        fetchQueueConfig: (query) => getApiObject("get", "system-settings" + query),
    },

    medicalReports: {
        fetchSickLeaves: (query) => getApiObject("get", "medical-reports/sick-leaves" + query),
        fetchDetailMedical: (query) => getApiObject("get", "medical-reports/detail-medical" + query),
        fetchDetailMedicalReportRequest: (query) => getApiObject("get", "detail-medical-report-request" + query),
        createDetailMedicalReportRequest: getApiObject("post", "detail-medical-report-request"),
        checkDischargeSummaryAvailability: (query) => getApiObject("get", "medical-reports/is-discharge-summary-available" + query),
        checkEscortFormAvailability: (query) => getApiObject("get", "medical-reports/is-escort-available" + query),
        checkDischargeInstructionAvailability: (query) => getApiObject("get", "medical-reports/is-discharge-instruction-available" + query),
        checkPatientEducationAvailability: (query) => getApiObject("get", "medical-reports/is-patient-education-available" + query),
        download: (en, type, query) => getApiObject("get", `medical-reports/download/${en}/${type}` + query),
        checkAttendanceCorrectionAvailability: (query) => getApiObject("get", "medical-reports/is-attendance-correction-available" + query),
    },

    ePharmacy: {
        homePageListing: (query) => getApiObject('get', 'products/home-listing' + query, "v3"),
        getProductById: (id, query) => getApiObject('get', 'products/' + id + query, "v2"),
        getRelatedProducts: (id, query) => getApiObject('get', 'products/' + id + '/related-similar' + query, "v2"),
        getFrequentlyBoughtTogether: (id, query) => getApiObject('get', 'products/' + id + '/frequently-bought-together' + query, "v2"),
        getCategories: (query) => getApiObject('get', 'categories' + query),
        getCategoryById: (id) => getApiObject('get', 'categories/' + id),
        getSymptoms: (query) => getApiObject('get', 'symptoms-relief' + query),
        getBrands: (query) => getApiObject('get', 'brands' + query),
        toggleFavoriteProduct: (id) => getApiObject('post', 'favorites/' + id, 'v1'),
        getFavoriteProducts: (query) => getApiObject('get', 'favorites' + query, 'v2'),
        getProducts: (query) => getApiObject('get', 'products/listing' + query, "v2"),
        addToCart: () => getApiObject('post', 'cart', "v2"),
        updateCart: (id) => getApiObject('patch', 'cart/' + id),
        removeFromCart: (id) => getApiObject('delete', 'cart/' + id),
        clearCart: () => getApiObject('delete', 'cart/clear-cart'),
        getCart: (query) => getApiObject('get', 'cart' + query, 'v2'),
        validateCoupon: (code, query) => getApiObject('get', 'coupons/' + code + query),
        getCmsSettings: (query) => getApiObject('get', 'cms-settings' + query),
        createOrder: () => getApiObject('post', 'orders', 'v2'),
        notifyWhenAvailable: (productId) => getApiObject('post', `products/${productId}/notify-when-available`),
        getMyOrders: (query) => getApiObject('get', 'orders/user-orders' + query),
        getOrderById: (orderId) => getApiObject('get', 'orders/' + orderId),
        cancelUserOrder: (orderId) => getApiObject('post', `orders/${orderId}/cancel`),
        createUserAddress: () => getApiObject('post', 'user-address'),
        updateUserAddress: (id) => getApiObject('patch', 'user-address/' + id),
        getUserAddresses: (query) => getApiObject('get', 'user-address' + query),
        getUserAddressById: (id) => getApiObject('get', 'user-address/' + id),
        deleteUserAddress: (id) => getApiObject('delete', 'user-address/' + id),
        getRiderById: (id) => getApiObject('get', 'epharmacy-users/' + id),
        getSupportTickets: (query) => getApiObject('get', 'tickets/my-tickets' + query),
        createSupportTicket: () => getApiObject('post', 'tickets'),
        deleteSupportTicket: (id) => getApiObject('delete', 'tickets/' + id),
        getSupportTicketMessages: (id, query) => getApiObject('get', 'tickets/' + id + '/messages' + query,),
        sendTicketMessage: (id) => getApiObject('post', 'tickets/' + id + '/message'),
        getOffers: (query) => getApiObject('get', 'offers/active' + query),
        getOfferById: (offerId) => getApiObject('get', 'offers/' + offerId),
        getOfferProducts: (offerId, query = '') => getApiObject('get', 'offers/' + offerId + '/products' + query, 'v2'),
        getUserWalletAmount: () => getApiObject('get', 'payment/wallet', 'v2'),
        getAnnouncements: (query) => getApiObject('get', 'announcements' + query),
        getMyDistanceFromPharmacy: () => getApiObject('post', 'location/calculate-distance'),
        getUnreadMessage: () => getApiObject('get', 'tickets/unread-messages'),
        markAsRead: (id) => getApiObject('patch', 'tickets/' + id + '/read'),
        getPharmacySchedule: (query) => getApiObject('get', 'pharmacy-schedule' + query),
        updatePharmacySchedule: () => getApiObject('post', 'pharmacy-schedule'),
        getOrderChat: (id, type) => getApiObject('get', `orders/${id}/chats/${type}`),
        sendOrderMessage: (id) => getApiObject('post', `orders/${id}/chats`),
        getOrderChatUnreadCount: () => getApiObject('get', 'orders/unread-count'),
        markOrderChatAsRead: (orderId, type) => getApiObject('post', `orders/${orderId}/mark-as-read/${type}`),
        reorderProducts: (orderId, query = '') => getApiObject('post', `orders/${orderId}/reorder` + query),
        getOrderPolicies: (query) => getApiObject('get', 'order-policy' + query),
        getUserOrderById: (orderId) => getApiObject('get', `orders/${orderId}/get-one`),
        getOrderSlots: (type, query) => getApiObject('get', `orders/${type}/slots` + query),
        getPharmacyAvailability: (query) => getApiObject('get', 'orders/pharmacy-availability' + query),
        viewProductDetail: () => getApiObject('post', `viewed`),
        fireViewCartEvent: () => getApiObject('post', `journify/track/view_cart`),
        fireBeginCartEvent: () => getApiObject('post', `journify/track/begin_checkout`),
        fireAddShippingInfoEvent: () => getApiObject('post', `journify/track/add_shipping_info`),
        fireAddPaymentInfoEvent: () => getApiObject('post', `journify/track/add_payment_info`),
        getBranches: (query) => getApiObject('get', `branches/nearby` + query),
        getBranchesCart: (id) => getApiObject('get', `cart?branchIds=${id}`, "v2"),
        createProductReview: () => getApiObject('post', `product-ratings`),
        getProductReviews: (id, query) => getApiObject('get', `product-ratings/product/${id}/reviews` + query),
        hyperpayPaymentVerify: () => getApiObject('post', `epharmacy/payments/hyperpay/verify`),
        applyCoupon:() => getApiObject('post',`coupons/applyCoupon`),
        removeCoupon:() => getApiObject('post',`coupons/removeCoupon`),
        getCartCoupon:(query) => getApiObject('get',`coupons/cart/applied` + query),
        getAISuggestions:(query) =>getApiObject('get',`products/suggested`+ query),
        getGiftCards: (query) => getApiObject('get', 'gift-card' + query),
        getMyGiftCards: (query) => getApiObject('get', 'gift-card/purchased/my' + query),
        purchaseDigitalGiftCard: () => getApiObject('post', `gift-card/purchase`),
        purchaseEGiftCard: () => getApiObject('post', `gift-card/purchase/e-gift`),
        updateGiftCardDeliveryDate: (id) => getApiObject('patch', `gift-card/purchased/${id}/delivery-date`),
        getPaymentMethods:(query) => getApiObject('get',`cms-settings/payment-methods` + query),
        analyzeSkinByImage: () => getApiObject('post', 'skin-checkup/analyze'),
        redeemGiftCard: () => getApiObject('post', 'gift-card/redeem'),
        viewGiftCardBySerialNumber: () => getApiObject('post', 'gift-card/activity/view-by-serial-number'),
        getCardTemplates: (query = '') => getApiObject('get', 'gift-card/card-templates' + query),
        getGiftCardPrices: (query = '') => getApiObject('get', 'gift-card/prices' + query),
    }
} 

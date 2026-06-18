import { axios, controller, source } from './services/axios';
import { userService } from './services';
import router from './router';
import Vue from "vue";
import { store } from './store';
import { CUSTOM_EVENTS } from './constants/epharmacy';


let pendingRequests = [];
export default function setup({ dispatch }) {
    let requestsPending = 0;
    const req = {
        pending: (config) => {
            if (!config) config = {};
            requestsPending++;
            if (config.url) pendingRequests.push(config.url);
            if (!isPreventLoadingAPI(config.url)) {
                dispatch(`user/setLoading`, true);
            }
        },
        done: (config) => {
            requestsPending--;
            const { url = '' } = config || {};
            if (url) {
                const index = pendingRequests.indexOf(url);
                pendingRequests.splice(index, 1)
            }
            const allPreventLoadingRequests = pendingRequests.every(url => {
                return isPreventLoadingAPI(url) && !url.includes('keepLoading=true')
            });
            if (requestsPending <= 0 || allPreventLoadingRequests) {
                dispatch(`user/setLoading`, false);
            }
        }
    };
    axios.interceptors.request.use(async (config) => {
        req.pending(config);
        const storedToken = userService.getToken();
        const guestId = userService.getGuestId();
        config.headers['X-Page-Path'] = window.location.pathname;
        config.headers['X-Page-Url'] = window.location.href;
        config.headers['X-Page-Title'] = document.title;
        config.headers['referrer'] = document.referrer;
        let token = null;
        if (storedToken) {
            const [rawToken, storedFingerprint] = storedToken.split(':');
            const currentFingerprint = await userService.getBrowserFingerprint();
            if (storedFingerprint === currentFingerprint) {
                token = rawToken;
            } else {
                userService.removeLoginInfo();
                userService.removeGuardianInfo();
                router.push({ name: "Login Dashboard" });
                return Promise.reject(new Error('Session invalidated.'));
            }
        }
        if (!isPreventCancellationAPI(config.url)) {
            config.signal = controller.signal;
            config.cancelToken = source.token;
        }
        config.headers['Accept-Language'] = userService.getStoredLang();
        config.headers['bypass-ash-deprecated-version'] = "true";
        if (guestId) config.headers['x-guest-id'] = guestId;
        config.headers['platform'] = "web"
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        if (process.env.NODE_ENV !== "production") {
            config.headers['bypass-tunnel-reminder'] = true;
        }
        return config;
    }, function (err) {
        req.done(err.config);
        return Promise.reject(err);
    });

    axios.interceptors.response.use(
        (response) => {
            req.done();
            checkAccess(response);
            return response;
        },
        (error) => {
            req.done();
            checkAccess(error.response);
            return Promise.reject(error);
        }
    );
}

function checkAccess(response) {
    if (response && response.status === 401 && !router.currentRoute.path.includes('auth')) {
        userService.removeLoginInfo();
        userService.removeGuardianInfo();
        userService.removeDeliveryAddress();
        store.dispatch('pharmacy/clearCart');
        router.push({ name: "Login Dashboard" })
    } else if (response && response.status == 422 && isPharmacyModule()) {
        const customErrorMsg = getCustomErrorMsg(response.config.url);
        if (customErrorMsg) {
            failureToast(customErrorMsg.message);
        } else {
            failureToast(response.data.message);
        }
    }
}

function isPharmacyModule() {
    return router.currentRoute.path.includes('pharmacy');
}

function isPreventLoadingAPI(url) {
    if (!url) return false;
        // const path = url.split('?')[0];
    const path = url;
    const apis = [
        /\/api\/v[1-3]\/tickets\/(\d+)\/messages$/,
        /\/api\/v[1-9]\/favorites\/\d+$/,
        /\/api\/v[0-9]+\/products\/home-listing$/,
        /\/api\/v\d+\/products\/listing$/,
        /\/api\/v[0-9]+\/tickets\/unread-messages$/,
        /\/api\/v\d+\/orders\/unread-count$/,
        /\/api\/v\d+\/tickets\/\d+\/read$/,
        /\/api\/v[0-9]+\/tickets\/my-tickets$/,
        /\/api\/v\d+\/cart$/,
        // /\/api\/v\d+\/cart\/\d+$/
        /\/api\/v[0-9]+\/tickets\/my-tickets$/,
        /\/api\/v\d+\/orders\/\d+\/chats$/,
        /\/api\/v\d+\/orders\/\d+\/chats\/(pre_order|rejected)$/,
        /\/api\/v\d+\/orders\/unread-count$/,
        /\/api\/v\d+\/orders\/\d+\/mark-as-read\/(rejected|pre_order)$/,
        /\/api\/v\d+\/orders\/\d+$/,
        /\/api\/v\d+\/orders\/user-orders$/,
        /\/api\/v\d+\/products\/home-listing$/,
        /\/api\/v\d+\/viewed$/,
        /\/api\/v\d+\/products\/\d+\/related$/,
        /\/api\/v\d+\/symptoms-relief$/,
        /\/api\/v\d+\/categories$/,
        /\/api\/v\d+\/brands$/,
        /\/api\/v\d+\/offers\/active$/,
        /\/api\/v\d+\/announcements$/,
        /\/api\/v\d+\/journify\/track\/begin_checkout$/,
        /\/api\/v\d+\/journify\/track\/view_cart$/,
        /\/api\/v\d+\/journify\/track\/add_shipping_info$/,
        /\/api\/v\d+\/journify\/track\/add_payment_info$/,
        /\/api\/v\d+\/user-address$/,
        /\/api\/v\d+\/branches\/nearby$/,
        /\/api\/v\d+\/product-ratings$/,
        // /\/api\/v\d+\/coupons\/removeCoupon$/,
        /\/api\/v[0-9]+\/products\/suggested\?search=.*/,

        /\/api\/v[0-9]+\/products\/listing(\?.*)?$/,
        /\/api\/v\d+\/gift-card\/activity\/view-by-serial-number$/,
    ];
    const match = apis.some(api => path.match(api));
    return match;
}

function isPreventCancellationAPI(url) {
    if (!url) return false;
    const path = url.split('?')[0];
    const apis = [
        /\/api\/v\d+\/cart$/,
        /\/api\/v\d+\/cart\/\d+$/,
        
    ]
    return apis.some(api => path.match(api));
}

function getCustomErrorMsg(url) {
    if (!url) return null;
    const path = url.split('?')[0];
    const apis = [
        {
            path: /\/api\/v\d+\/location\/calculate-distance$/,
            message: 'Your address is far away from the pharamcy'
        }
    ]

    return apis.find(api => path.match(api.path));
}

function failureToast(message) {
    Vue.toasted.show(message || 'Semething went wrong', {
        theme: "bubble",
        position: "top-right",
        type: "error",
        duration: 5000,
    });
}

function resetPendingRequests() {
    console.log('custom events');
    pendingRequests = [];
    console.log(pendingRequests, 'pending request ');
}

window.addEventListener(CUSTOM_EVENTS.RESET_CANCELLATION, resetPendingRequests)
import axios from 'axios';
import { CUSTOM_EVENTS } from '../constants/epharmacy';

let CancelToken = axios.CancelToken;
let source = CancelToken.source();

let controller = new AbortController();

let resetCancellation = function () {
    source.cancel('Operation canceled by the user.');
    source = CancelToken.source();
    controller.abort();
    controller = new AbortController();
    window.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.RESET_CANCELLATION));
}

export { axios, source, controller, resetCancellation };
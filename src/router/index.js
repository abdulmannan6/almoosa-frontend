import Vue from "vue";
import Router from "vue-router";

import ComingSoon from "../pages/coming-soon";
import ContactUs from "../pages/contact-us";

import Body from "../components/body";
import AuthBody from "../components/auth_body";
import AuthBodyPatient from "../components/auth_body_patient";

import GuestUserModule from "../components/guest-user";

import Profile from "../pages/user/user-profile";
import myReviews from "../pages/user/my-reviews.vue";
import babyCam from "../pages/user/baby-cam";
import moduleIframe from "../pages/user/module-iframe";
import subModule from "../pages/user/sub-module.vue";

import Dashboard from "../pages/dashboard";
import Iframe from "../pages/iframe";
import Feedback from "../pages/feedback";
import EmployeePortal from "../pages/employee-portal";
import ZoomConnect from "../pages/zoom-connect";
import ZoomConnectNative from "../pages/zoom-connect-native";

import RouterViewModule from "../components/module";

import AppointmentModule from "../pages/appointment";
import AppointmentMethodModule from "../pages/appointment/appointment-method-module";
import BookAppointment from "../pages/appointment/book-appointment";
import UpcomingAppointment from "../pages/appointment/upcoming-appointment";
import appointmentDetail from "../pages/appointment/appointment-detail";
import appointmentHistory from "../pages/appointment/appointment-history-timeline";
import findSpecialist from "../pages/appointment/find-specialist";
import doctorList from "../pages/appointment/doctor-list";
// import onSpotConsultation from "../pages/onspot-consultation/onspot-consultation";

import myOnspotModule from "../pages/onspot-consultation";
import OnSpotConsultation from "../pages/onspot-consultation/onspot-consultation";
import ZoomNativeConnect from "../pages/onspot-consultation/zoom-connect-native";

import doctorDetails from "../pages/appointment/doctor-details";
import selectPaymentMethod from "../pages/appointment/select-payment-method";
import payNow from "../pages/appointment/pay-now";
import callEnd from "../pages/appointment/call-end";

import paymentSuccess from "../pages/payment-success";
import paymentFailure from "../pages/payment-failure";
import paymentCancelled from "../pages/payment-cancelled";

import promotionsModule from "../pages/promotions";
import promotionsList from "../pages/promotions/promotions-list";
import promotionsDetails from "../pages/promotions/promotions-details";

import labWorksModule from "../pages/lab-works";
import labWorksDoctors from "../pages/lab-works/doctor-list";
import labWorksReports from "../pages/lab-works/report-list";
import labWorksDetails from "../pages/lab-works/report-detail";

import messageModule from "../pages/message-care-team";
import messageUser from "../pages/message-care-team/user";
import messageConsent from "../pages/message-care-team/consent";
import messageChat from "../pages/message-care-team/chat";
import promSurvey from "../pages/message-care-team/prom";

import radiologyReportModule from "../pages/radiology-reports";
import radiologyReportDoctors from "../pages/radiology-reports/doctor-list";
import radiologyReportReports from "../pages/radiology-reports/report-list";
import radiologyReportDetails from "../pages/radiology-reports/report-detail";

import sleepReportModule from "../pages/sleep-reports";
import sleepReportDoctors from "../pages/sleep-reports/doctor-list";
import sleepReportReports from "../pages/sleep-reports/report-list";
import sleepReportDetails from "../pages/sleep-reports/report-detail";

import echocardiogramReportModule from "../pages/echocardiogram-reports";
import echocardiogramReportDoctors from "../pages/echocardiogram-reports/doctor-list";
import echocardiogramReportReports from "../pages/echocardiogram-reports/report-list";
import echocardiogramReportDetails from "../pages/echocardiogram-reports/report-detail";

import cathlabReportModule from "../pages/cathlab-reports";
import cathlabReportDoctors from "../pages/cathlab-reports/doctor-list";
import cathlabReportReports from "../pages/cathlab-reports/report-list";
import cathlabReportDetails from "../pages/cathlab-reports/report-detail";

import ecgReportModule from "../pages/ecg-reports";
import ecgReportDoctors from "../pages/ecg-reports/doctor-list";
import ecgReportReports from "../pages/ecg-reports/report-list";
import ecgReportDetails from "../pages/ecg-reports/report-detail";

import eegReportModule from "../pages/eeg-reports";
import eegReportDoctors from "../pages/eeg-reports/doctor-list";
import eegReportReports from "../pages/eeg-reports/report-list";
import eegReportDetails from "../pages/eeg-reports/report-detail";

import patientWalkin from "../pages/queue-system/patient-walkin";
import checkinDepartments from "../pages/queue-system/checkin-departments";
import queueDoctors from "../pages/queue-system/queue-doctors";
import queueAppointment from "../pages/queue-system/queue-appointment";
import ticketList from "../pages/queue-system/ticket-list";

import healthEducationModule from "../pages/health-education";
import healthEducationList from "../pages/health-education/health-education-list";
import healthEducationDetails from "../pages/health-education/health-education-details";

import servicesPackagesModule from "../pages/services-packages";
import servicesPackagesList from "../pages/services-packages/services-packages-list";
import servicesPackagesDetails from "../pages/services-packages/services-packages-details";
import servicesPackagesDetailsBooked from "../pages/services-packages/services-packages-book-details";
import servicesPackagesDetailsTerms from "../pages/services-packages/services-packages-details-terms";

import insuranceModule from "../pages/insurance";
import insuranceMyMedical from "../pages/insurance/my-medical-insurance";
import addNewInsurance from "../pages/insurance/add-new-insurance";

import myTimelineModule from "../pages/my-timeline";
import myTimelineList from "../pages/my-timeline/timeline-list";
import myTimelineDetails from "../pages/my-timeline/timeline-details";
import promList from "../pages/my-timeline/prom-list";
import promDetails from "../pages/my-timeline/prom-details";
import addProm from "../pages/my-timeline/add-prom";

import myMedicationModule from "../pages/my-medication";
import myMedicationSessionList from "../pages/my-medication/medication-session-list";
import myMedicationList from "../pages/my-medication/medication-list";
import myMedicationDetails from "../pages/my-medication/medication-detail";

import Login from "../pages/authentication/login";
import OTP from "../pages/authentication/otp";
import ForgotPassword from "../pages/authentication/forgot_password";
import NewPassword from "../pages/authentication/new_password";
import Register from "../pages/authentication/register";
import RegisterMedicalFile from "../pages/authentication/registerMedicalFile";
import LoginDashboard from "../pages/authentication/login_dashboard";
import Rider_login from "../pages/authentication/rider_login.vue";
import Rider_verification from "../pages/authentication/rider_verification.vue";

import CriticalCare from "../pages/critical-care";
import InPatients from "../pages/in-patients";
import DischargePatients from "../pages/discharge-patients";
import Ovr from "../pages/ovr";

import TermsAndCondition from "../pages/authentication/terms-and-condition";

import familyMembersModule from "../pages/family-members";
import familyMembersList from "../pages/family-members/family-member-list";
import familyMembersForm from "../pages/family-members/family-member-form";

import VirtualTour from "../pages/virtual-tour";

import seeAllNotifications from "../pages/see-all-notifications";
import notificationsSettings from "../pages/notifications-setting";
import { userService } from "../services";
import symptopChecker from "../pages/symptom-checker/symptoms-checker";
import survey from "../pages/symptom-checker/survey";
import confirmSurvey from "../pages/symptom-checker/confirm-survey";

import sickLeaveList from "../pages/medical-reports/sick-leave-list";
import medicalSessionList from "../pages/medical-reports/medical-session-list";
import detailMedicalList from "../pages/medical-reports/detail-medical-list";

import medicalFileList from "../pages/medical-file/medical-file-list";
import PharmacyBody from '../components/pharmacy/body.vue';
import PharmacyDashboard from '../pages/pharmacy/dashboard.vue';
import CategorizedProducts from "../pages/pharmacy/categorized-products.vue";
import SkinCareCheckup from "../pages/pharmacy/skin-care-checkup.vue";
// import UserRegister from '../pages/authentication/user-register.vue';
import CategoriesListing from "../pages/pharmacy/categories-listing.vue";
import ticketsListing from "../pages/pharmacy/tickets-listing.vue";

import RiderOrder from "../pages/rider-panel/rider-order.vue";
import OrderDeliverd from "../pages/rider-panel/order-deliverd.vue";
import RiderOtp from "../pages/authentication/rider-otp.vue";
import RiderNewPassword from "../pages/authentication/rider-new-password.vue";
import ProductsSearch from "../pages/pharmacy/products-search.vue";
import OfferDetail from '../pages/pharmacy/offer-detail.vue';
import OrderChat from '../pages/pharmacy/order-chat.vue';

// phase 2 components 
import SelectLocationMap from '../pages/pharmacy/select-loction-map.vue';
import PharmacyPaymentSuccess from "../pages/pharmacy/payment-success";
import PharmacyPaymentCancelled from "../pages/pharmacy/payment-cancelled";
import PharmacyPaymentFailed from "../pages/pharmacy/payment-failure";


Vue.use(Router);

const routes = [
  { path: "", redirect: { name: "default" } },
  {
    path: "/",
    component: Body,
    children: [
      {
        path: "coming-soon",
        name: "Coming Soon",
        component: ComingSoon,
        meta: {
          title: "Coming Soon | Almoosa Health Group",
        },
      },
      //RIDER SECTION FOR ORDER RIDERS   
      {
        path: 'rider-orders',
        component: RiderOrder,
        name: 'Rider Order',
        meta: {
          public: false
        }
      },
      {
        path: 'order-deliverd',
        component: OrderDeliverd,
        name: 'Order Deliverd',
        meta: {
          public: true
        }
      },

      {
        path: "contact-us",
        name: "Contact Us",
        component: ContactUs,
        meta: {
          title: "Contact Us | Almoosa Health Group",
          public: true,
          hideButtons: true,
        },
      },
      {
        path: "dashboard",
        name: "default",
        component: Dashboard,
        meta: {
          title: "Dashboard | Almoosa Health Group",
        },
      },
      {
        path: "symptom-checker",
        name: "Symptom Checker",
        component: symptopChecker,
        meta: {
          title: "Symptop Checker | Almoosa Health Group",
        },
      },
      {
        path: "confirm-survey",
        name: "Confirm Survey",
        component: confirmSurvey,
        meta: {
          title: "Confirm Survey | Almoosa Health Group",
        },
      },

      {
        path: "survey",
        name: "Survey",
        component: survey,
        meta: {
          title: "Survey | Almoosa Health Group",
        },
      },
      {
        path: "profile",
        name: "Profile",
        component: Profile,
        meta: {
          title: "View Profile | Almoosa Health Group",
        },
      },
      {
        path: "baby-cam",
        component: babyCam,
        name: "Baby Cam",
        meta: {
          title: "Baby Cam | Almoosa Health Group",
        },
      },
      {
        path: "module-iframe",
        component: moduleIframe,
        name: "Module Iframe",
        meta: {
          title: "Module Iframe | Almoosa Health Group",
        },
      },
      {
        path: "submodules",
        component: subModule,
        name: "Sub Module",
        meta: {
          title: "Sub Module | Almoosa Health Group",
        },
      },
      {
        path: "my-reviews",
        name: "My Reviews",
        component: myReviews,
        meta: {
          title: "My Reviews | Almoosa Health Group",
        },
      },
      {
        path: "find-a-specialist",
        name: "Find A Specialist",
        component: doctorList,
        meta: {
          title: "Find A Specialist | Almoosa Health Group",
        },
      },
      // {
      //   path: "onspot-consultation",
      //   name: "On Spot Consultation",
      //   component: onSpotConsultation,
      //   meta: {
      //     title: "On Spot Consultation | Almoosa Health Group",
      //   },
      // },
      {
        path: "find-a-specialist/details",
        name: "Specialist Details",
        component: doctorDetails,
        meta: {
          title: "Specialist Details | Almoosa Health Group",
        },
      },
      {
        path: "on-spot-consultation",
        component: myOnspotModule,
        children: [
          {
            path: "",
            name: "OnSpot Consultation",
            redirect: { name: "OnSpot Lobby" },
          },
          {
            path: "lobby",
            name: "OnSpot Lobby",
            component: OnSpotConsultation,
            meta: {
              title: "OnSpot Consultation | Almoosa Specialist Hospital",
            },
          },
          {
            path: "connect",
            name: "Connect Native Zoom",
            component: ZoomNativeConnect,
            meta: {
              title: "Connect | Almoosa Specialist Hospital",
            },
          },
        ],
      },
      {
        path: "webview",
        component: RouterViewModule,
        children: [
          {
            path: "terms-and-condition",
            name: "Terms and Condition WebView",
            component: TermsAndCondition,
            meta: {
              title: "Terms and Condition | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
          {
            path: "onspot-consultation",
            name: "On Spot Consultation WebView",
            component: OnspotConsultation,
            meta: {
              title: "On Spot Consultation | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
          {
            path: "services-packages/:id",
            name: "Service and Package Terms WebView",
            component: TermsAndCondition,
            meta: {
              title: "Service and Package Terms | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
          {
            path: "confirm-survey",
            name: "Confirm Survey WebView",
            component: confirmSurvey,
            meta: {
              title: "Confirm Survey | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
          {
            path: "symptom-checker",
            name: "Symptom Checker WebView",
            component: symptopChecker,
            meta: {
              title: "Symptop Checker | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
          {
            path: "survey",
            name: "Survey WebView",
            component: survey,
            meta: {
              title: "Survey | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
              webview: true,
            },
          },
        ],
      },



      {
        path: "appointment",
        component: AppointmentModule,
        children: [
          {
            path: "payment/success",
            name: "Payment Success",
            component: paymentSuccess,
            meta: {
              title: "Payment Success | Almoosa Health Group",
            },
          },
          {
            path: "payment/failure",
            name: "Payment Failure",
            component: paymentFailure,
            meta: {
              title: "Payment Failure | Almoosa Health Group",
            },
          },
          {
            path: "payment/cancelled",
            name: "Payment Cancel",
            component: paymentCancelled,
            meta: {
              title: "Payment Cancelled | Almoosa Health Group",
            },
          },
          {
            path: ":method",
            component: AppointmentMethodModule,
            children: [
              {
                path: "",
                name: "Create Appointment",
                redirect: { name: "Find Specialist" },
              },
              {
                path: "upcoming",
                name: "Upcoming Appointment",
                component: UpcomingAppointment,
                meta: {
                  title: "Upcoming Appointment | Almoosa Health Group",
                },
              },
              {
                path: "detail",
                name: "Appointment Detail",
                component: appointmentDetail,
                meta: {
                  title: "Appointment Detail | Almoosa Health Group",
                },
              },
              {
                path: "history",
                name: "Appointment History",
                component: appointmentHistory,
                meta: {
                  title: "Appointment History | Almoosa Health Group",
                },
              },
              {
                path: "find-specialist",
                name: "Find Specialist",
                component: findSpecialist,
                meta: {
                  title: "Find Specialist | Almoosa Health Group",
                },
              },
              {
                path: "doctors",
                name: "Doctor List",
                component: doctorList,
                meta: {
                  title: "Find Specialist | Almoosa Health Group",
                },
              },
              {
                path: "doctor-details",
                name: "Doctor Details",
                component: doctorDetails,
                meta: {
                  title: "Doctor Details | Almoosa Health Group",
                },
              },
              {
                path: "book",
                name: "Book Appointment",
                component: BookAppointment,
                meta: {
                  title: "Book Appointment | Almoosa Health Group",
                },
              },
              {
                path: "select-payment-method",
                name: "Select Payment Method",
                component: selectPaymentMethod,
                meta: {
                  title: "Select Payment Method | Almoosa Health Group",
                },
              },
              {
                path: "pay-now",
                name: "Pay Now",
                component: payNow,
                meta: {
                  title: "Pay Now | Almoosa Health Group",
                },
              },
            ],
          },
          {
            path: "connect/call/:connectId",
            component: Iframe,
            name: "Connect",
            meta: {
              title: "Connect | Almoosa Health Group",
            },
          },
          {
            path: "feedback",
            component: Feedback,
            name: "Feedback",
            meta: {
              title: "Feedback | Almoosa Health Group",
            },
          },
          {
            path: "employee-portal",
            component: EmployeePortal,
            name: "Employee Portal",
            meta: {
              title: "Employee Portal | Almoosa Health Group",
            },
          },

          {
            path: "connect/zoom",
            component: ZoomConnect,
            name: "Connect Zoom",
            meta: {
              title: "Connect | Almoosa Health Group",
            },
          },
          {
            path: "connect/zoom-native",
            component: ZoomConnectNative,
            name: "Connect Zoom Native",
            meta: {
              title: "Connect | Almoosa Health Group",
            },
          },
          {
            path: "connect/rate",
            component: callEnd,
            name: "Rate Doctor",
            meta: {
              title: "Rate Doctor | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "promotions",
        component: promotionsModule,
        children: [
          {
            path: "",
            name: "Promotions",
            component: promotionsList,
            meta: {
              title: "Promotions | Almoosa Health Group",
            },
          },
          {
            path: "details",
            name: "Promotion Details",
            component: promotionsDetails,
            meta: {
              title: "Promotion Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "lab-works",
        component: labWorksModule,
        children: [
          {
            path: "",
            name: "Lab Works",
            redirect: { name: "Lab Work Doctors" },
          },
          {
            path: "doctors",
            name: "Lab Work Doctors",
            component: labWorksDoctors,
            meta: {
              title: "Lab Work - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Lab Work Reports",
            component: labWorksReports,
            meta: {
              title: "Lab Work - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Lab Work Report Details",
            component: labWorksDetails,
            meta: {
              title: "Lab Work - Report Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "message-care-team",
        component: messageModule,
        children: [
          {
            path: "",
            name: "Message Care Team",
            redirect: { name: "Message Care Team User" },
          },
          {
            path: "user",
            name: "Message Care Team User",
            component: messageUser,
            meta: {
              title: "Message Care Team - User | Almoosa Health Group",
            },
          },
          {
            path: "consent",
            name: "Message Care Team Consent",
            component: messageConsent,
            meta: {
              title: "Message Care Team - Consent | Almoosa Health Group",
            },
          },
          {
            path: "chat",
            name: "Message Care Team Chat",
            component: messageChat,
            meta: {
              title: "Message Care Team - Chat | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "radiology-report",
        component: radiologyReportModule,
        children: [
          {
            path: "",
            name: "Radiology Report",
            redirect: { name: "Radiology Report Doctors" },
          },
          {
            path: "doctors",
            name: "Radiology Report Doctors",
            component: radiologyReportDoctors,
            meta: {
              title: "Radiology Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Radiology Reports",
            component: radiologyReportReports,
            meta: {
              title: "Radiology Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Radiology Report Details",
            component: radiologyReportDetails,
            meta: {
              title: "Radiology Report - Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "echocardiogram-report",
        component: echocardiogramReportModule,
        children: [
          {
            path: "",
            name: "Echocardiogram Report",
            redirect: { name: "Echocardiogram Report Doctors" },
          },
          {
            path: "doctors",
            name: "Echocardiogram Report Doctors",
            component: echocardiogramReportDoctors,
            meta: {
              title:
                "Echocardiogram Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Echocardiogram Reports",
            component: echocardiogramReportReports,
            meta: {
              title: "Echocardiogram Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Echocardiogram Report Details",
            component: echocardiogramReportDetails,
            meta: {
              title: "Echocardiogram Report - Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "cathlab-report",
        component: cathlabReportModule,
        children: [
          {
            path: "",
            name: "Cathlab Report",
            redirect: { name: "Cathlab Report Doctors" },
          },
          {
            path: "doctors",
            name: "Cathlab Report Doctors",
            component: cathlabReportDoctors,
            meta: {
              title: "Cathlab Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Cathlab Reports",
            component: cathlabReportReports,
            meta: {
              title: "Cathlab Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Cathlab Report Details",
            component: cathlabReportDetails,
            meta: {
              title: "Cathlab Report - Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "ecg-report",
        component: ecgReportModule,
        children: [
          {
            path: "",
            name: "Ecg Report",
            redirect: { name: "Ecg Report Doctors" },
          },
          {
            path: "doctors",
            name: "Ecg Report Doctors",
            component: ecgReportDoctors,
            meta: {
              title: "Ecg Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Ecg Reports",
            component: ecgReportReports,
            meta: {
              title: "Ecg Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Ecg Report Details",
            component: ecgReportDetails,
            meta: {
              title: "Ecg Report - Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "eeg-report",
        component: eegReportModule,
        children: [
          {
            path: "",
            name: "Eeg Report",
            redirect: { name: "Eeg Report Doctors" },
          },
          {
            path: "doctors",
            name: "Eeg Report Doctors",
            component: eegReportDoctors,
            meta: {
              title: "Eeg Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Eeg Reports",
            component: eegReportReports,
            meta: {
              title: "Eeg Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Eeg Report Details",
            component: eegReportDetails,
            meta: {
              title: "Eeg Report - Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "sleep-report",
        component: sleepReportModule,
        children: [
          {
            path: "",
            name: "Sleep Report",
            redirect: { name: "Sleep Report Doctors" },
          },
          {
            path: "doctors",
            name: "Sleep Report Doctors",
            component: sleepReportDoctors,
            meta: {
              title: "Sleep Report - Select Doctor | Almoosa Health Group",
            },
          },
          {
            path: "reports",
            name: "Sleep Reports",
            component: sleepReportReports,
            meta: {
              title: "Sleep Report - Reports | Almoosa Health Group",
            },
          },
          {
            path: "reports/details",
            name: "Sleep Report Details",
            component: sleepReportDetails,
            meta: {
              title: "Sleep Report - Details | Almoosa Health Group",
            },
          },
        ],
      },

      {
        path: "critical-care",
        name: "Critical Results",
        component: CriticalCare,
        meta: {
          title: "Critical Results Patients - Reports | Almoosa Health Group",
        },
      },
      {
        path: "ovr",
        name: "Ovr",
        component: Ovr,
        meta: {
          title: "Ovr - Reports | Almoosa Health Group",
        },
      },
      {
        path: "inpatients",
        name: "InPatients",
        component: InPatients,
        meta: {
          title: "View InPatients - Reports | Almoosa Health Group",
        },
      },
      {
        path: "discharge-patients",
        name: "Discharge Patients",
        component: DischargePatients,
        meta: {
          title: "View Discharge Patients - Reports | Almoosa Health Group",
        },
      },
      {
        path: "health-education",
        component: healthEducationModule,
        children: [
          {
            path: "",
            name: "Health Education",
            redirect: { name: "Health Education List" },
          },
          {
            path: "list",
            name: "Health Education List",
            component: healthEducationList,
            meta: {
              title: "Health Education | Almoosa Health Group",
            },
          },
          {
            path: "details/:id",
            name: "Health Education Details",
            component: healthEducationDetails,
            meta: {
              title: "Health Education Details | Almoosa Health Group",
              public: true,
              hideWhatsapp: true,
            },
          },
        ],
      },
      {
        path: "services-packages",
        component: servicesPackagesModule,
        children: [
          {
            path: "",
            name: "Services Packages",
            redirect: { name: "Services Packages List" },
          },
          {
            path: "list",
            name: "Services Packages List",
            component: servicesPackagesList,
            meta: {
              title: "Services Packages | Almoosa Health Group",
            },
          },
          {
            path: "details/available",
            name: "Services Packages Details",
            component: servicesPackagesDetails,
            meta: {
              title: "Services Packages Details | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "details/booked",
            name: "Services Packages Details Booked",
            component: servicesPackagesDetailsBooked,
            meta: {
              title: "Services Packages Details | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "details/:method/terms-and-condition/:id",
            name: "Services Packages Details Terms",
            component: servicesPackagesDetailsTerms,
            meta: {
              title: "Services Packages Details | Almoosa Health Group",
              public: true,
            },
          },
        ],
      },
      {
        path: "insurance",
        component: insuranceModule,
        children: [
          {
            path: "",
            name: "Medical Insurance",
            redirect: { name: "Medical Insurance List" },
          },
          {
            path: "list",
            name: "Medical Insurance List",
            component: insuranceMyMedical,
            meta: {
              title: "Medical Insurance | Almoosa Health Group",
            },
          },
          {
            path: "add",
            name: "Add New Insurance",
            component: addNewInsurance,
            meta: {
              title: "Add New Insurance | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "my-timeline",
        component: myTimelineModule,
        children: [
          {
            path: "",
            name: "My Timeline",
            redirect: { name: "My Timeline List" },
          },
          {
            path: "list",
            name: "My Timeline List",
            component: myTimelineList,
            meta: {
              title: "My Timeline | Almoosa Health Group",
            },
          },
          {
            path: "prom-list",
            name: "PROM List",
            component: promList,
            meta: {
              title: "PROM List | Almoosa Health Group",
            },
          },
          {
            path: "prom-details",
            name: "PROM Details",
            component: promDetails,
            meta: {
              title: "PROM Details | Almoosa Health Group", 
            },
          },
          {
            path: "add-prom",
            name: "Add PROM",
            component: addProm,
            meta: {
              title: "Add PROM | Almoosa Health Group",
            },
          },
          {
            path: "details",
            name: "My Timeline Details",
            component: myTimelineDetails,
            meta: {
              title: "My Timeline Details | Almoosa Health Group",
            },
          },
          {
            path: "prom-survey",
            name: "Message Care Team Prom",
            component: promSurvey,
            meta: {
              title: "Message Care Team - Prom Survey | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "my-medication",
        component: myMedicationModule,
        children: [
          {
            path: "",
            name: "My Medication",
            redirect: { name: "My Medication Sessions" },
          },
          {
            path: "sessions",
            name: "My Medication Sessions",
            component: myMedicationSessionList,
            meta: {
              title: "My Medication Sessions | Almoosa Health Group",
            },
          },
          {
            path: "list",
            name: "My Medication List",
            component: myMedicationList,
            meta: {
              title: "My Medications | Almoosa Health Group",
            },
          },
          {
            path: "details",
            name: "My Medication Details",
            component: myMedicationDetails,
            meta: {
              title: "My Medication Details | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "family-members",
        component: familyMembersModule,
        children: [
          {
            path: "",
            name: "Family Members",
            redirect: { name: "Family Members List" },
          },
          {
            path: "list",
            name: "Family Members List",
            component: familyMembersList,
            meta: {
              title: "Family Members | Almoosa Health Group",
            },
          },
          {
            path: "add",
            name: "Family Members Create",
            component: familyMembersForm,
            meta: {
              title: "Add Family Member | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "virtual-tour",
        name: "Virtual Tour",
        component: VirtualTour,
        meta: {
          title: "Virtual Tour | Almoosa Health Group",
        },
      },
      {
        path: "sick-leave-list",
        name: "Sick Leave",
        component: sickLeaveList,
        meta: {
          title: "Sick Leave | Almoosa Health Group",
        },
      },
      {
        path: "medical-reports",
        component: RouterViewModule,
        children: [
          {
            path: "list",
            name: "Medical Sessions",
            component: medicalSessionList,
            meta: {
              title: "Medical Sessions | Almoosa Health Group",
            },
          },
          {
            path: "detail-medical/:visit_no",
            name: "Detail Medical",
            component: detailMedicalList,
            meta: {
              title: "Detail Medical | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "see-all-notifications",
        name: "All Notifications",
        component: seeAllNotifications,
        meta: {
          title: "All Notifications | Almoosa Health Group",
        },
      },
      {
        path: "queue",
        component: RouterViewModule,
        children: [
          {
            path: "departments",
            name: "Patient Walkin",
            component: patientWalkin,
            meta: {
              title: "Patient Walk-in | Almoosa Health Group",
            },
          },
          {
            path: "checkin-departments",
            name: "Checkin Departments",
            component: checkinDepartments,
            meta: {
              title: "Checkin Departments | Almoosa Health Group",
            },
          },
          {
            path: "queue-doctors",
            name: "Queue Doctors",
            component: queueDoctors,
            meta: {
              title: "Queue Doctor | Almoosa Health Group",
            },
          },
          {
            path: "queue-appointment",
            name: "Queue Appointment",
            component: queueAppointment,
            meta: {
              title: "Queue Appointment| Almoosa Health Group",
            },
          },

          {
            path: "ticket-list",
            name: "Ticket List",
            component: ticketList,
            meta: {
              title: "Ticket List | Almoosa Health Group",
            },
          },
        ],
      },
      {
        path: "notifications-settings",
        name: "Notifications Settings",
        component: notificationsSettings,
        meta: {
          title: "Notifications Settings | Almoosa Health Group",
        },
      },
      {
        path: "medical-file",
        name: "Medical File",
        component: medicalFileList,
        meta: {
          title: "Medical File | Almoosa Health Group",
        },
      },
    ],
  },
  {
    path: "/auth",
    component: AuthBody,
    children: [
      {
        path: "user",
        name: "Patient Login",
        component: AuthBodyPatient,
        children: [
          {
            path: "dashboard",
            name: "Login Dashboard",
            component: LoginDashboard,
            meta: {
              title: "Login Dashboard | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "login",
            name: "Login",
            component: Login,
            meta: {
              title: "Login | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "rider-login",
            name: "Rider Login",
            component: Rider_login,
            meta: {
              title: "Rider Login | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "rider-forgot-password",
            name: "Rider Forgot Password",
            component: Rider_verification,
            meta: {
              title: "Forgot Password | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "rider-new-password",
            name: "Rider New Password",
            component: RiderNewPassword,
            meta: {
              title: "Forgot Password | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "otp",
            name: "OTP",
            component: OTP,
            meta: {
              title: "OTP | Almoosa Health Group",
              public: true,
              hideButtons: true,
            },
          },
          {
            path: "rider-otp",
            name: "Rider OTP",
            component: RiderOtp,
            meta: {
              title: "Rider OTP | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "forgot-password",
            name: "Forgot Password",
            component: ForgotPassword,
            meta: {
              title: "Forgot Password | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "new-password",
            name: "New Password",
            component: NewPassword,
            meta: {
              title: "New Password | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "register",
            component: RouterViewModule,
            children: [
              {
                path: "",
                name: "Register",
                component: Register,
                meta: {
                  title: "Register | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "medical-file",
                name: "Register Medical File",
                component: RegisterMedicalFile,
                meta: {
                  title: "Register via Medical File | Almoosa Health Group",
                  public: true,
                },
              },
            ],
          },
          {
            path: 'user-register',
            component: UserRegister,
            name: 'User Register',
            meta: {
              title: "User Register | Almoosa Health Group",
              public: true,
            },
          },
          {
            path: "terms-and-condition",
            name: "Terms and Condition",
            component: TermsAndCondition,
            meta: {
              title: "Terms and Condition | Almoosa Health Group",
              public: true,
              hideButtons: true,
            },
          },
          {
            path: "guest",
            component: GuestUserModule,
            children: [
              {
                path: "coming-soon",
                name: "Coming Soon Guest",
                component: ComingSoon,
                meta: {
                  title: "Coming Soon | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "contact-us",
                name: "Contact Us Guest",
                component: ContactUs,
                meta: {
                  title: "Contact Us | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "appointment",
                component: AppointmentModule,
                children: [
                  {
                    path: ":method",
                    component: AppointmentMethodModule,
                    children: [
                      {
                        path: "find-specialist",
                        name: "Find Specialist Guest",
                        component: findSpecialist,
                        meta: {
                          title: "Find Specialist | Almoosa Health Group",
                          public: true,
                        },
                      },
                      {
                        path: "doctors",
                        name: "Doctor List Guest",
                        component: doctorList,
                        meta: {
                          title: "Find Specialist | Almoosa Health Group",
                          public: true,
                        },
                      },
                      {
                        path: "doctor-details",
                        name: "Doctor Details Guest",
                        component: doctorDetails,
                        meta: {
                          title: "Doctor Details | Almoosa Health Group",
                          public: true,
                        },
                      },
                    ],
                  },
                ],
              },
              {
                path: "find-a-specialist",
                name: "Find A Specialist Guest",
                component: doctorList,
                meta: {
                  title: "Find A Specialist | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "find-a-specialist/details",
                name: "Specialist Details Guest",
                component: doctorDetails,
                meta: {
                  title: "Specialist Details | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "health-education",
                component: healthEducationModule,
                children: [
                  {
                    path: "",
                    name: "Health Education Guest",
                    redirect: { name: "Health Education List Guest" },
                  },
                  {
                    path: "list",
                    name: "Health Education List Guest",
                    component: healthEducationList,
                    meta: {
                      title: "Health Education | Almoosa Health Group",
                      public: true,
                    },
                  },
                  {
                    path: "details/:id",
                    name: "Health Education Details Guest",
                    component: healthEducationDetails,
                    meta: {
                      title: "Health Education Details | Almoosa Health Group",
                      public: true,
                    },
                  },
                ],
              },
              {
                path: "virtual-tour",
                name: "Virtual Tour Guest",
                component: VirtualTour,
                meta: {
                  title: "Virtual Tour | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "symptom-checker",
                name: "Symptom Checker Guest",
                component: symptopChecker,
                meta: {
                  title: "Symptom Checker | Almoosa Health Group",
                  public: true,
                },
              },
              {
                path: "survey",
                name: "Survey Guest",
                component: survey,
                meta: {
                  title: "Survey | Almoosa Health Group",
                  public: true,
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/pharmacy',
    component: PharmacyBody,
    children: [
      {
        path: 'gift-cards',
        component: GiftCardsListing,
        name: ROUTE_NAMES.GIFT_CARDS_LISTING,
        meta: {
          public: true,
          title: 'Gift Cards | Almoosa Health Group'
        }
      },
      {
        path: 'send-gift-card',
        component: SendGiftCard,
        name: ROUTE_NAMES.SEND_GIFT_CARD,
        meta: {
          public: true,
          title: 'Send Gift Card | Almoosa Health Group'
        }
      },
      {
        path: 'purchase-gift-card',
        component: GiftCardPaymentMethods,
        name: ROUTE_NAMES.GIFT_CARD_PAYMENT_METHODS,
        meta: {
          public: true,
          title: 'Purchase Gift Card | Almoosa Health Group'
        }
      },
      {
        path: 'dashboard',
        component: PharmacyDashboard,
        name: 'Pharmacy Dashboard',
        meta: {
          public: true,
          title: 'Pharmacy Dashboard | Almoosa Health Group'
        }
      },
      {
        path: "tickets-listing",
        name: "tickets Listing ",
        component: ticketsListing,
        meta: {
          title: "Support | Almoosa Health Group",
        },
      },

      {
        path: 'my-favorites',
        component: MyFavorites,
        name: 'My Favorites',
        meta: {
          public: false,
          title: 'My Favorites | Almoosa Health Group'
        }
      },
      {
        path: 'offer-detail',
        component: OfferDetail,
        name: 'Offer Detail',
        meta: {
          public: true,
          title: 'Offer Detail | Almoosa Health Group'
        }
      },
      {
        path: 'products-search',
        component: ProductsSearch,
        name: 'Products Search',
        meta: {
          public: true,
          title: 'Products Search | Almoosa Health Group'
        }
      },
      {
        path: 'skin-care-checkup',
        component: SkinCareCheckup,
        name: 'Skin Care Checkup',
        meta: {
          public: true,
          title: 'Skin Care Checkup | Almoosa Health Group'
        }
      },
      {
        path: 'categorized-products',
        component: CategorizedProducts,
        name: 'Categorized Products',
        meta: {
          public: true,
          title: 'Categorized Products | Almoosa Health Group'
        }
      },
      {
        path: 'categories-listing',
        component: CategoriesListing,
        name: 'Categories Listing',
        meta: {
          public: true,
          title: 'Categories Listing | Almoosa Health Group'
        }
      },
      {
        path: 'pay-now',
        component: PharmacyPayNow,
        name: 'Pharmacy Pay Now',
        meta: {
          public: false,
          title: 'Payment | Almoosa Health Group'
        }
      },
      {
        path: 'payment-success',
        component: PharmacyPaymentSuccess,
        name: 'Pharmacy Payment Success',
        meta: {
          public: false,
          title: 'Payment Success | Almoosa Health Group'
        }
      },
      {
        path: 'payment-failure',
        component: PharmacyPaymentFailed,
        name: 'Pharmacy Payment Failure',
        meta: {
          public: false,
          title: 'Payment Failure | Almoosa Health Group'
        }
      },
      {
        path: 'payment-cancelled',
        component: PharmacyPaymentCancelled,
        name: 'Pharmacy Payment Cancel',
        meta: {
          public: false,
          title: 'Payment Cancelled | Almoosa Health Group'
        }
      },
      {
        path: 'brands-listing',
        component: BrandsListing,
        name: 'Brands Listing',
        meta: {
          public: true,
          title: 'Brands Listing | Almoosa Health Group'
        }
      },
      {
        path: 'product-detail',
        component: ProductDetail,
        name: 'Product Detail',
        meta: {
          public: true,
          title: 'Product Detail | Almoosa Health Group'
        }
      },
      {
        path: 'offers-listing',
        component: OffersListing,
        name: 'Offers Listing',
        meta: {
          public: true,
          title: 'Offers Listing | Almoosa Health Group'
        }
      },
      {
        path: 'symptoms-listing',
        component: SymptomsListing,
        name: 'Symptoms Listing',
        meta: {
          public: true,
          title: 'Symptoms Listing | Almoosa Health Group'
        }
      },
      {
        path: 'add-to-cart',
        component: AddToCart,
        name: 'Add To Cart',
        meta: {
          public: true,
          title: 'Add To Cart | Almoosa Health Group'
        }
      },
      {
        path: 'delivery-method',
        component: DeliveryMethod,
        name: 'Delivery Method',
        meta: {
          public: false,
          title: 'Delivery Method | Almoosa Health Group'
        }
      },
      {
        path: 'return-policy',
        component: ReturnPolicy,
        name: 'Return Policy',
        meta: {
          public: false,
          title: 'Return Policy | Almoosa Health Group'
        }
      },
      {
        path: "see-all-notifications",
        name: "Pharmacy Notifications",
        component: seeAllNotifications,
        meta: {
          title: "All Notifications | Almoosa Health Group",
          public: false,
        },
      },
      {
        path: 'order-placed',
        component: OrderPlaced,
        name: 'Order Placed',
        meta: {
          public: false,
          title: 'Order Placed | Almoosa Health Group'
        }
      },
      {
        path: 'order-success',
        component: OrderSuccess,
        name: 'Order Success',
        meta: {
          public: false,
          title: 'Order Success | Almoosa Health Group'
        }
      },
      {
        path: 'my-account',
        component: MyAccount,
        name: 'My Account',
        meta: {
          public: false,
          title: 'My Orders | Almoosa Health Group'
        }
      },
      {
        path: 'order-detail',
        component: OrderDetail,
        name: 'Order Detail',
        meta: {
          public: false,
          title: 'Order Detail | Almoosa Health Group'
        }
      },
      {
        path: 'order-chat/:id',
        component: OrderChat,
        name: 'Order Chat',
        meta: {
          public: false,
          title: 'Preorder Chat | Almoosa Health Group'
        }
      },
      {
        path: 'select-location-map',
        component: SelectLocationMap,
        name: 'Select Location Map',
        meta: {
          public: false,
          title: 'Select Location Map | Almoosa Health Group'
        }
      },
       {
        path: 'map-order',
        component: MapOrder,
        name: 'Map Order',
        meta: {
          public: true,
          title: 'Select Location Map | Almoosa Health Group'
        }
      },
    
    ]
  },
  {
    path: "*",
    redirect: "/coming-soon",
  },
];

const router = new Router({
  routes,
  base: "/",
  linkActiveClass: "active",
  linkExactActiveClass: "exact-active",
  mode: "history",
  scrollBehavior() {
    return { x: 0, y: 0 };
  },
});

import { resetCancellation } from "../services/axios";
import OnspotConsultation from "../pages/onspot-consultation/onspot-consultation.vue";
let previousRoute = null;
import MyFavorites from "../pages/pharmacy/my-favorites.vue";
import BrandsListing from "../pages/pharmacy/brands-listing.vue";
import ProductDetail from "../pages/pharmacy/product-detail.vue";
import OffersListing from "../pages/pharmacy/offers-listing.vue";
import SymptomsListing from "../pages/pharmacy/symptoms-listing.vue";
import AddToCart from "../pages/pharmacy/add-to-cart.vue";
import DeliveryMethod from "../pages/pharmacy/delivery-method.vue";
import OrderPlaced from "../pages/pharmacy/order-placed.vue";
import OrderSuccess from "../pages/order-success.vue";
import MyAccount from "../pages/pharmacy/my-account.vue";
import PharmacyPayNow from "../pages/pharmacy/pharmacy-pay-now.vue";
import OrderDetail from "../pages/pharmacy/order-detail.vue";
import UserRegister from "../pages/authentication/user-register.vue";
import ReturnPolicy from "../pages/pharmacy/return-policy.vue";
import MapOrder from "../pages/pharmacy/map-order.vue";
import GiftCardsListing from "../pages/pharmacy/gift-cards-listing.vue";
import SendGiftCard from "../pages/pharmacy/send-gift-card.vue";
import GiftCardPaymentMethods from "../pages/pharmacy/gift-card-payment-methods.vue";
import { ROUTE_NAMES } from "../constants/epharmacy";

router.beforeEach((to, from, next) => {
  previousRoute = from;
  resetCancellation();
  if (to.meta.title) document.title = to.meta.title;
  if (
    to.meta.public ||
    to.path === "/callback" ||
    userService.isAuthenticatedUser()
  ) {
    return next();
  }
  next({ name: "Login Dashboard" });
});
export { previousRoute };
export default router;

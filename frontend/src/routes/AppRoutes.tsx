import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
import Signup from "../pages/auth/Signup";
import UserSignup from "../pages/auth/UserSignup";
import Login from "../pages/auth/Login";
import VerifyOtp from "../pages/auth/VerifyOtp";
import ForgotPassword from "../pages/auth/ForgotPassword";
import VerifyForgotPasswordOtp from "../pages/auth/VerifyForgotPasswordOtp";
import ResetPassword from "../pages/auth/ResetPassword";
import HospitalSignup from "../pages/auth/HospitalSignup";
import ManageCampaign from "../pages/user/medical/ManageCampaign";

import EmergencyCampaigns from "../pages/user/campaigns/EmergencyCampaigns";
import UserDashboard from "../pages/user/UserDashboard";
import UserHospitals from "../pages/user/UserHospitals";
import MedicalAssistance from "../pages/user/medical/MedicalAssistance";
import MedicalRequestForm from "../pages/user/medical/MedicalRequestForm";
import MyMedicalRequests from "../pages/user/medical/MyMedicalRequests";
import Campaigns from "../pages/user/campaigns/Campaigns";
import CampaignDetails from "../pages/user/campaigns/CampaignDetails";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminHospitals from "../pages/admin/AdminHospitals";
import AdminHospitalDetails from "../pages/admin/AdminHospitalDetails";
import AdminMedicalRequests from "../pages/admin/AdminMedicalRequests";
import AdminMedicalRequestDetails from "../pages/admin/AdminMedicalRequestDetails";
import HospitalDashboard from "../pages/hospital/HospitalDashboard";
import HospitalMedicalRequests from "../pages/hospital/HospitalMedicalRequests";
import HospitalMedicalRequestDetails from "../pages/hospital/HospitalMedicalRequestDetails";
import CampaignUpdates from "../pages/user/campaigns/CampaignUpdates";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import { ROUTES } from "../constants/routes";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Only for logged-out visitors: a logged-in user is sent to their home (Back button fix) */}
        <Route element={<GuestRoute />}>
          <Route path={ROUTES.HOME} element={<LandingPage />} />
          <Route path={ROUTES.SIGNUP} element={<Signup />} />
          <Route path={ROUTES.SIGNUP_USER} element={<UserSignup />} />
          <Route path={ROUTES.SIGNUP_HOSPITAL} element={<HospitalSignup />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.VERIFY_OTP} element={<VerifyOtp />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
          <Route path={ROUTES.VERIFY_FORGOT_OTP} element={<VerifyForgotPasswordOtp />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
                  <Route path={ROUTES.USER_CAMPAIGN_MANAGE} element={<ManageCampaign />} />
          <Route path={ROUTES.USER_HOME} element={<UserDashboard />} />
          <Route path={ROUTES.USER_HOSPITALS} element={<UserHospitals />} />
          <Route path={ROUTES.USER_MEDICAL} element={<MedicalAssistance />} />
          <Route path={ROUTES.USER_MEDICAL_APPLY} element={<MedicalRequestForm />} />
          <Route path={ROUTES.USER_MEDICAL_REQUESTS} element={<MyMedicalRequests />} />
          <Route path={ROUTES.USER_CAMPAIGNS} element={<Campaigns />} />
          <Route path={ROUTES.USER_CAMPAIGN_DETAILS} element={<CampaignDetails />} />
                    <Route path={ROUTES.USER_CAMPAIGN_UPDATES} element={<CampaignUpdates />} />
                              <Route path={ROUTES.USER_EMERGENCY} element={<EmergencyCampaigns />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path={ROUTES.ADMIN_HOME} element={<AdminDashboard />} />
          <Route path={ROUTES.ADMIN_HOSPITALS} element={<AdminHospitals />} />
          <Route path={ROUTES.ADMIN_HOSPITAL_DETAILS} element={<AdminHospitalDetails />} />
          <Route path={ROUTES.ADMIN_MEDICAL_REQUESTS} element={<AdminMedicalRequests />} />
          <Route path={ROUTES.ADMIN_MEDICAL_REQUEST_DETAILS} element={<AdminMedicalRequestDetails />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["hospital"]} />}>
          <Route path={ROUTES.HOSPITAL_HOME} element={<HospitalDashboard />} />
          <Route path={ROUTES.HOSPITAL_MEDICAL_REQUESTS} element={<HospitalMedicalRequests />} />
          <Route path={ROUTES.HOSPITAL_MEDICAL_REQUEST_DETAILS} element={<HospitalMedicalRequestDetails />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
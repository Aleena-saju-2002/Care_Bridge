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

import UserDashboard from "../pages/user/UserDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminHospitals from "../pages/admin/AdminHospitals";
import AdminHospitalDetails from "../pages/admin/AdminHospitalDetails";
import HospitalDashboard from "../pages/hospital/HospitalDashboard";

import ProtectedRoute from "./ProtectedRoute";
import { ROUTES } from "../constants/routes";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.SIGNUP} element={<Signup />} />
        <Route path={ROUTES.SIGNUP_USER} element={<UserSignup />} />
        <Route path={ROUTES.SIGNUP_HOSPITAL} element={<HospitalSignup />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.VERIFY_OTP} element={<VerifyOtp />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.VERIFY_FORGOT_OTP} element={<VerifyForgotPasswordOtp />} />
        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

        <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
          <Route path={ROUTES.USER_HOME} element={<UserDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path={ROUTES.ADMIN_HOME} element={<AdminDashboard />} />
          <Route path={ROUTES.ADMIN_HOSPITALS} element={<AdminHospitals />} />
          <Route path={ROUTES.ADMIN_HOSPITAL_DETAILS} element={<AdminHospitalDetails />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["hospital"]} />}>
          <Route path={ROUTES.HOSPITAL_HOME} element={<HospitalDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
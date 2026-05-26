import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, getDashboardPath } from '@/store/authStore';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { RoleSelectionPage } from '@/pages/RoleSelectionPage';
import { UserDashboard } from '@/pages/dashboards/UserDashboard';
import { LawyerDashboard } from '@/pages/dashboards/LawyerDashboard';
import { AdminDashboard } from '@/pages/dashboards/AdminDashboard';
import { LawyersPage } from '@/pages/LawyersPage';
import { LawyerDetailPage } from '@/pages/LawyerDetailPage';
import { PaymentPage } from '@/pages/PaymentPage';
import { PaymentSuccessPage } from '@/pages/PaymentSuccessPage';
import { PaymentFailurePage } from '@/pages/PaymentFailurePage';

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/lawyers" element={<LawyersPage />} />
        <Route path="/lawyers/:id" element={<LawyerDetailPage />} />

        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />
        <Route
          path="/signup/role"
          element={
            <GuestOnly>
              <RoleSelectionPage />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <SignupPage />
            </GuestOnly>
          }
        />

        <Route element={<ProtectedRoute allowedRoles={['user']} />}>
          <Route path="/dashboard/user" element={<UserDashboard />} />
          <Route path="/appointments/:appointmentId/payment" element={<PaymentPage />} />
          <Route
            path="/appointments/:appointmentId/payment/success"
            element={<PaymentSuccessPage />}
          />
          <Route
            path="/appointments/:appointmentId/payment/failure"
            element={<PaymentFailurePage />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['lawyer']} />}>
          <Route path="/dashboard/lawyer" element={<LawyerDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardShell } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/home/HomeView';
import { AppointmentSection } from './components/appointments/AppointmentSection';
import { ProductCatalog } from './components/shop/ProductCatalog';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PatientDashboard } from './components/patient/PatientDashboard';
import { LoginScreen } from './components/auth/LoginScreen';
import { EyeCareChatbot } from './components/assistant/EyeCareChatbot';

// Modals
import { BookAppointmentModal } from './components/appointments/BookAppointmentModal';
import { UserAuthModal } from './components/auth/UserAuthModal';
import { WritePrescriptionModal } from './components/doctor/WritePrescriptionModal';
import { ProductDetailModal } from './components/shop/ProductDetailModal';
import { CartDrawer } from './components/shop/CartDrawer';
import { CheckoutModal } from './components/shop/CheckoutModal';
import { VirtualTryOnModal } from './components/future/VirtualTryOnModal';
import { AIFrameRecommendationModal } from './components/future/AIFrameRecommendationModal';
import { Toast } from './components/common/Toast';

const AppContent: React.FC = () => {
  const { activeView, isAuthenticated, currentRole } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toast />
      </>
    );
  }

  return (
    <>
      <DashboardShell footer={<Footer />}>
        {activeView === 'home' && <HomeView />}
        {activeView === 'appointments' && <AppointmentSection />}
        {activeView === 'catalogue' && <ProductCatalog />}
        {activeView === 'assistant' && <EyeCareChatbot />}
        {activeView === 'patient-portal' && currentRole === 'patient' && <PatientDashboard />}
        {activeView === 'doctor-portal' && currentRole === 'doctor' && <DoctorDashboard />}
        {activeView === 'admin-panel' && currentRole === 'admin' && <AdminDashboard />}
      </DashboardShell>

      {/* Global Modals & Drawers */}
      <BookAppointmentModal />
      <UserAuthModal />
      <WritePrescriptionModal />
      <ProductDetailModal />
      <CartDrawer />
      <CheckoutModal />
      <VirtualTryOnModal />
      <AIFrameRecommendationModal />
      <Toast />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

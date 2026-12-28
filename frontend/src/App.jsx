import React, { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import BookingDrawer from './components/BookingDrawer.jsx';
import AuthModal from './components/AuthModal.jsx';
import HomePage from './pages/HomePage.jsx';
import DoctorsDirectoryPage from './pages/DoctorsDirectoryPage.jsx';
import DoctorProfilePage from './pages/DoctorProfilePage.jsx';
import PatientDashboardPage from './pages/PatientDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useToast } from './context/ToastContext.jsx';

export default function App() {
  const [drawerDoctor, setDrawerDoctor] = useState(null);
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const handleQuickBook = (doc) => {
    if (!user) {
      showToast('Please sign in or register to book an appointment.', 'warning', 'Sign In Required');
      openAuthModal();
      return;
    }
    setDrawerDoctor(doc);
  };

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage onQuickBook={handleQuickBook} />}
          />
          <Route
            path="/doctors"
            element={
              <DoctorsDirectoryPage
                onQuickBook={handleQuickBook}
              />
            }
          />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />
          <Route path="/appointments" element={<PatientDashboardPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Routes>
      </main>
      <Footer />

      <BookingDrawer
        doctor={drawerDoctor}
        onClose={() => setDrawerDoctor(null)}
      />
      <AuthModal />
    </>
  );
}

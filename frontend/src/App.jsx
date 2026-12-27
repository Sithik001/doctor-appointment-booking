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

export default function App() {
  const [drawerDoctor, setDrawerDoctor] = useState(null);

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage onQuickBook={(doc) => setDrawerDoctor(doc)} />}
          />
          <Route
            path="/doctors"
            element={
              <DoctorsDirectoryPage
                onQuickBook={(doc) => setDrawerDoctor(doc)}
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

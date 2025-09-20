import React from 'react';
import { 
  createBrowserRouter, 
  RouterProvider,
  createRoutesFromElements,
  Route,
  Outlet,
  Navigate
} from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import HealthLegalAgent from './components/HealthLegalAgent';
import SmartScheduling from './components/SmartScheduling';
import SkinHealthMonitor from './components/SkinHealthMonitor';
import HealthFitnessCoach from './components/HealthFitnessCoach';
import MedGuide from './components/MedGuide';
import SOSButton from './components/SOSButton';
import BloodTestAnalyzer from './components/BloodTestAnalyzer';
import ManageAppointments from './components/ManageAppointments';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Outlet />
    </div>
  );
};

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<MainLayout />}>
      <Route path="/" element={
        <RequireAuth>
          <Hero />
        </RequireAuth>
      } />
      <Route path="/health" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Skin Health Monitor</h1>
          <div className="space-y-8">
            <SkinHealthMonitor className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl" />
          </div>
        </main>
      } />
      <Route path="/fitness" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Health & Fitness Coach</h1>
          <HealthFitnessCoach className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl" />
        </main>
      } />
      <Route path="/legal-agent" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Health Legal Assistant</h1>
          <HealthLegalAgent className="max-w-3xl mx-auto bg-white shadow-lg rounded-xl" />
        </main>
      } />
      <Route path="/appointments" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Smart Scheduling</h1>
          <RequireAuth>
            <SmartScheduling className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl" />
          </RequireAuth>
        </main>
      } />
      <Route path="/medguide" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">MedGuide</h1>
          <MedGuide className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl" />
        </main>
      } />
      <Route path="/blood-test" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Blood Test Analyzer</h1>
          <BloodTestAnalyzer className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl" />
        </main>
      } />
      <Route path="/sos" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Emergency SOS</h1>
          <SOSButton className="max-w-md mx-auto" />
        </main>
      } />
      <Route path="/manage-appointments" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Manage Appointments</h1>
          <RequireAuth>
            <ManageAppointments />
          </RequireAuth>
        </main>
      } />
      <Route path="/login" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Login</h1>
          <Login />
        </main>
      } />
      <Route path="/signup" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Sign Up</h1>
          <Signup />
        </main>
      } />
      <Route path="*" element={
        <main className="container mx-auto px-4 py-24">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Page Not Found</h1>
          <p className="text-center">The page you're looking for doesn't exist.</p>
        </main>
      } />
    </Route>
  )
);

function App() {
  return <RouterProvider router={router} />;
}

export default App;

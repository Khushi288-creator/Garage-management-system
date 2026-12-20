import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerFormPage from './pages/CustomerFormPage';
import CustomerDetails from './components/customers/CustomerDetails';
import Vehicles from './pages/Vehicles';
import VehicleFormPage from './pages/VehicleFormPage';
import VehicleDetails from './components/vehicles/VehicleDetails';
import ServiceRequests from './pages/ServiceRequests';
import ServiceFormPage from './pages/ServiceFormPage';
import ServiceDetails from './components/services/ServiceDetails';
import Settings from './pages/Settings';
import ProtectedRoute from './components/auth/ProtectedRoute';

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'customers', element: <Customers /> },
      { path: 'customers/new', element: <CustomerFormPage /> },
      { path: 'customers/:id', element: <CustomerDetails /> },
      { path: 'customers/:id/edit', element: <CustomerFormPage /> },
      { path: 'vehicles', element: <Vehicles /> },
      { path: 'vehicles/new', element: <VehicleFormPage /> },
      { path: 'vehicles/:id', element: <VehicleDetails /> },
      { path: 'vehicles/:id/edit', element: <VehicleFormPage /> },
      { path: 'service-requests', element: <ServiceRequests /> },
      { path: 'service-requests/new', element: <ServiceFormPage /> },
      { path: 'service-requests/:id', element: <ServiceDetails /> },
      { path: 'service-requests/:id/edit', element: <ServiceFormPage /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
]);

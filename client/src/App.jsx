import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './components/HomePage';
import { ProfileSetupProvider } from './context/ProfileSetupContext';
import PrivateRoute from './components/common/PrivateRoute';
import './App.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SnackbarProvider } from 'notistack';
import AIChatBox from './components/chat/AIChatBox';

// Route components load on demand; the home page stays in the main bundle.
const ErrorPage = lazy(() => import('./components/error/ErrorPage'));
const NotFoundPage = lazy(() => import('./components/error/NotFoundPage'));
const Login = lazy(() => import('./components/auth/Login'));
const Register = lazy(() => import('./components/auth/Register'));
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('./components/auth/VerifyEmail'));
const ShowroomPage = lazy(() => import('./components/pages/ShowroomPage'));
const VehicleDetailPage = lazy(() => import('./components/pages/VehicleDetailPage'));
const SetupBasicInfo = lazy(() => import('./components/profile/setup/SetupBasicInfo'));
const SetupProfilePicture = lazy(() => import('./components/profile/setup/SetupProfilePicture'));
const SetupPersonalInfo = lazy(() => import('./components/profile/setup/SetupPersonalInfo'));
const SetupAddress = lazy(() => import('./components/profile/setup/SetupAddress'));
const SetupPreferences = lazy(() => import('./components/profile/setup/SetupPreferences'));
const ProfileOverview = lazy(() => import('./components/profile/ProfileOverview'));
const AccountSettings = lazy(() => import('./components/profile/AccountSettings'));
const EmailSettings = lazy(() => import('./components/profile/EmailSettings'));
const NotificationSettings = lazy(() => import('./components/profile/NotificationSettings'));
const SavedCars = lazy(() => import('./components/profile/SavedCars'));
const ActivityHistory = lazy(() => import('./components/profile/ActivityHistory'));
const Support = lazy(() => import('./components/profile/Support'));
const AdminLayout = lazy(() => import('./components/admin/layout/AdminLayout'));
const Dashboard = lazy(() => import('./components/admin/dashboard/Dashboard'));
const UsersList = lazy(() => import('./components/admin/users/UsersList'));
const VehiclesList = lazy(() => import('./components/admin/vehicles/VehiclesList'));
const VehicleForm = lazy(() => import('./components/admin/vehicles/VehicleForm'));
const AnalyticsDashboard = lazy(() => import('./components/admin/analytics/AnalyticsDashboard'));
const OrdersList = lazy(() => import('./components/admin/sales/OrdersList'));
const TransactionsList = lazy(() => import('./components/admin/sales/TransactionsList'));
const OrderDetails = lazy(() => import('./components/admin/sales/OrderDetails'));
const TransactionDetails = lazy(() => import('./components/admin/sales/TransactionDetails'));
const MyOrders = lazy(() => import('./components/order/MyOrders'));
const UserOrderDetails = lazy(() => import('./components/order/OrderDetails'));
const ContentManagement = lazy(() => import('./components/admin/content/ContentManagement'));
const AdminSettings = lazy(() => import('./components/admin/settings/AdminSettings'));
const FeedbackManagement = lazy(() => import('./components/admin/feedback/FeedbackManagement'));
const SalesLayout = lazy(() => import('./components/sales/layout/SalesLayout'));
const SalesDashboard = lazy(() => import('./components/sales/dashboard/SalesDashboard'));
const CustomerList = lazy(() => import('./components/sales/customers/CustomerList'));
const QuotationList = lazy(() => import('./components/sales/quotations/QuotationList'));
const SellerInquiryManagement = lazy(() => import('./components/seller/inquiries/SellerInquiryManagement'));
const SellerOrderManagement = lazy(() => import('./components/seller/orders/SellerOrderManagement'));
const SellerDiscountManagement = lazy(() => import('./components/seller/discounts/SellerDiscountManagement'));
const SellerFeedbackManagement = lazy(() => import('./components/seller/feedback/SellerFeedbackManagement'));
const SellerSettings = lazy(() => import('./components/seller/settings/SellerSettings'));

const SalesRoute = ({ children }) => (
    <PrivateRoute>
        {({ user }) => {
            if (user.role !== 'sales') {
                return <Navigate to="/" replace />;
            }
            return children;
        }}
    </PrivateRoute>
);

const PageFallback = () => (
    <div className="grid min-h-screen place-items-center bg-background-dark">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary-light" />
    </div>
);

const App = () => {


    return (
        <SnackbarProvider maxSnack={3}>
            <Suspense fallback={<PageFallback />}>
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/showroom" element={<ShowroomPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/vehicles/:id" element={<VehicleDetailPage />} />

                {/* Protected routes */}
                <Route path="/setup/*" element={
                    <PrivateRoute>
                        <ProfileSetupProvider />
                    </PrivateRoute>
                }>
                    <Route index element={<SetupBasicInfo />} />
                    <Route path="step1" element={<SetupBasicInfo />} />
                    <Route path="step2" element={<SetupProfilePicture />} />
                    <Route path="step3" element={<SetupPersonalInfo />} />
                    <Route path="step4" element={<SetupAddress />} />
                    <Route path="step5" element={<SetupPreferences />} />
                </Route>

                {/* Profile Routes - Protected */}
                <Route path="/profile" element={
                    <PrivateRoute>
                        <ProfileOverview />
                    </PrivateRoute>
                } />
                <Route path="/profile/settings" element={
                    <PrivateRoute>
                        <AccountSettings />
                    </PrivateRoute>
                } />
                <Route path="/profile/emails" element={
                    <PrivateRoute>
                        <EmailSettings />
                    </PrivateRoute>
                } />
                <Route path="/profile/notifications" element={
                    <PrivateRoute>
                        <NotificationSettings />
                    </PrivateRoute>
                } />
                <Route path="/profile/saved" element={
                    <PrivateRoute>
                        <SavedCars />
                    </PrivateRoute>
                } />
                <Route path="/profile/activity" element={
                    <PrivateRoute>
                        <ActivityHistory />
                    </PrivateRoute>
                } />
                <Route path="/profile/support" element={
                    <PrivateRoute>
                        <Support />
                    </PrivateRoute>
                } />

                {/* Order Management Routes - Protected */}
                <Route path="/orders" element={
                    <PrivateRoute>
                        <MyOrders />
                    </PrivateRoute>
                } />
                <Route path="/orders/:id" element={
                    <PrivateRoute>
                        <UserOrderDetails />
                    </PrivateRoute>
                } />

                {/* Error routes */}
                <Route path="/error" element={<ErrorPage />} />
                <Route path="*" element={<NotFoundPage />} />

                {/* Admin routes */}
                <Route path="/admin" element={
                    <PrivateRoute>
                        <AdminLayout />
                    </PrivateRoute>
                }>
                    <Route index element={<Dashboard />} />
                    <Route path="users" element={<UsersList />} />
                    <Route path="vehicles" element={<VehiclesList />} />
                    <Route path="vehicles/new" element={<VehicleForm />} />
                    <Route path="vehicles/:id/edit" element={<VehicleForm />} />
                    <Route path="analytics" element={<AnalyticsDashboard />} />
                    
                    {/* Sales routes */}
                    <Route path="sales">
                        <Route path="orders" element={<OrdersList />} />
                        <Route path="orders/:id" element={<OrderDetails />} />
                        <Route path="transactions" element={<TransactionsList />} />
                        <Route path="transactions/:id" element={<TransactionDetails />} />
                    </Route>
                    <Route path="content" element={<ContentManagement />} />
                    <Route path="feedback" element={<FeedbackManagement />} />
                    <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* Sales Panel Routes */}
                <Route
                    path="/sales"
                    element={
                        <SalesRoute>
                            <SalesLayout />
                        </SalesRoute>
                    }
                >
                    <Route index element={<Navigate to="/sales/dashboard" replace />} />
                    <Route path="dashboard" element={<SalesDashboard />} />
                    <Route path="customers" element={<CustomerList />} />
                    <Route path="orders" element={<SellerOrderManagement />} />
                    <Route path="quotations" element={<QuotationList />} />
                    <Route path="inquiries" element={<SellerInquiryManagement />} />
                    <Route path="discounts" element={<SellerDiscountManagement />} />
                    <Route path="feedback" element={<SellerFeedbackManagement />} />
                    <Route path="settings" element={<SellerSettings />} />
                </Route>
            </Routes>
            </Suspense>
            <AIChatBox />
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
            />
        </SnackbarProvider>
    );
};

export default App; 
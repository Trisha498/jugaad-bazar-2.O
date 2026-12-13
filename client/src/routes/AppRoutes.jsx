
import React from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

import Home from "../pages/Home";
import Marketplace from "../pages/Marketplace";
import ProductDetails from "../pages/ProductDetails";
import Exchange from "../pages/Exchange";
import SellerProfile from "../pages/SellerProfile";

import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";

import NotFound from "../pages/NotFound";
import Sell from "../pages/Sell";
import EditProduct from "../pages/EditProduct";
import Verification from "../pages/Verification";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import Wishlist from "../pages/Wishlist";
import MyListings from "../pages/MyListings";
import MyOrders from "../pages/MyOrders";
import Chat from "../pages/Chat";
import Notifications from "../pages/Notifications";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminReports from "../pages/admin/AdminReports";
import AdminVerifications from "../pages/admin/AdminVerifications";
import AdminTransactions from "../pages/admin/AdminTransactions";
import AdminCategories from "../pages/admin/AdminCategories";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public marketplace pages */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/exchange" element={<Exchange />} />
        <Route path="/user/:userId" element={<SellerProfile />} />
      </Route>

      {/* Authentication pages */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Protected marketplace pages */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/sell" element={<Sell />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      {/* Student dashboard */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/my-listings" element={<MyListings />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/edit-product/:id" element={<EditProduct />} />
        <Route path="/verification" element={<Verification />} />
      </Route>

      {/* Admin panel */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminTransactions />} />
        <Route path="exchanges" element={<AdminTransactions />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="verifications" element={<AdminVerifications />} />
        <Route path="categories" element={<AdminCategories />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;

import React from "react";
import { Navigate } from "react-router-dom";
import { authService } from "../services/api";

export default function ProtectedRoute({ children }) {
  const admin = authService.getCurrentUser();
  const token = localStorage.getItem("adminToken");

  if (!admin || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

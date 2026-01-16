import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// import Navbar from "./Navbar/Navbar";
import OutsideDefault from "./Outsidetraining/OutsideDefault";
import RequestTrainConfirm from "./Outsidetraining/RequestTrainConfirm";
import RequestTrain from "./Outsidetraining/TrainRequest";
import TrainApprover from "./Outsidetraining/TrainApprover";
import DocumentTracking from "./Outsidetraining/DocumentTracking";
import ClearDocument from "./Outsidetraining/ClearDocument";


import InternalDefault from "./Internaltraining/InternalDefault"
import CourseRequest from "./Internaltraining/CourseRequest"

import Login from "./Login/Login";
import PageMain from "./PagesDefault/PageMain";

import "./App.css";    
 

function ProtectedRoute({ children, isAuthenticated }) {
  return isAuthenticated ? children : <Navigate to="/login" />;
}

export default function App() {
  const [isAuthenticated, setAuthenticated] = useState(false);

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={<Login setAuthenticated={setAuthenticated} />}
        />
     <Route
          path="/pageMain"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <PageMain setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/outside"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <OutsideDefault setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <InternalDefault setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
         <Route
          path="/request-train-confirm"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <RequestTrainConfirm setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
         <Route
          path="/request-train"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <RequestTrain setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
          <Route
          path="/approver-train"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <TrainApprover  setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
          <Route
          path="/document-tracking"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DocumentTracking  setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
          <Route
          path="/clear-document"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <ClearDocument  setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/course-request"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <CourseRequest setAuthenticated={setAuthenticated} />
            </ProtectedRoute>
          }
        />
       
    {/* Add default route to redirect to /login */}
    <Route path="/" element={<Navigate to="/login" />} />
        {/* Catch-all route for 404 */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
}
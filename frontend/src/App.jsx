import { useState } from "react";

import Home from "./pages/customer/Home";
import OTPLogin from "./pages/OTPLogin";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";

import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

import "./App.css";
import "./index.css";

function App() {
  // Customer authentication state
  const [page, setPage] = useState("home");
  const [mobileNumber, setMobileNumber] = useState("");
  const [signupToken, setSignupToken] = useState("");
  const [token, setToken] = useState("");
  const [customer, setCustomer] = useState(null);
  const [homeKey, setHomeKey] = useState(0);

  // Separate admin authentication state
  const [adminToken, setAdminToken] = useState(null);
  const [admin, setAdmin] = useState(null);

  // Admin login
  const handleAdminLogin = (receivedToken, adminData) => {
    setAdminToken(receivedToken);
    setAdmin(adminData);
  };

  // Admin logout
  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdmin(null);
  };

  // Open login or profile from homepage
  const handleOpenAccount = () => {
    setPage(token ? "profile" : "login");
  };

  // Return to homepage
  const handleHome = () => {
    setMobileNumber("");
    setSignupToken("");
    setPage("home");
  };

  // New customer after OTP verification
  const handleSignup = (
    verifiedMobileNumber,
    verificationToken
  ) => {
    if (!verifiedMobileNumber || !verificationToken) {
      throw new Error(
        "Mobile verification failed. Please verify OTP again."
      );
    }

    setMobileNumber(verifiedMobileNumber);
    setSignupToken(verificationToken);
    setToken("");
    setCustomer(null);
    setPage("signup");
  };

  // Successful customer login or registration
  const handleLogin = (authToken) => {
    if (!authToken) {
      throw new Error("Authentication token is missing");
    }

    setToken(authToken);
    setMobileNumber("");
    setSignupToken("");
    setCustomer(null);
    setPage("profile");
  };

  // Open edit profile
  const handleEdit = (customerData) => {
    setCustomer(customerData);
    setPage("editProfile");
  };

  // Open edit profile from navbar
  const handleNavbarEdit = () => {
    if (!token) {
      setPage("login");
      return;
    }

    if (!customer) {
      setPage("profile");
      return;
    }

    setPage("editProfile");
  };

  // Successful profile update
  const handleSave = (updatedCustomer) => {
    setCustomer(updatedCustomer);
    setPage("profile");
  };

  // Customer logout
  const handleLogout = () => {
    setToken("");
    setSignupToken("");
    setCustomer(null);
    setMobileNumber("");

    // Reset cart and homepage state
    setHomeKey((previousKey) => previousKey + 1);

    setPage("home");
  };

  // Return from signup to login
  const handleBackToLogin = () => {
    setMobileNumber("");
    setSignupToken("");
    setPage("login");
  };

  // Admin portal
  const path = window.location.pathname;

  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!adminToken || !admin || admin.role !== "admin") {
      return (
        <AdminLogin onLogin={handleAdminLogin} />
      );
    }

    return (
      <AdminDashboard
        admin={admin}
        token={adminToken}
        onLogout={handleAdminLogout}
      />
    );
  }

  // Customer website
  return (
    <>
      {/* Keep homepage mounted to preserve cart state */}
      <div
        style={{
          display: page === "home" ? "block" : "none",
        }}
      >
        <Home
          key={homeKey}
          isAuthenticated={Boolean(token)}
          customer={customer}
          onAccountClick={handleOpenAccount}
          onEditProfile={handleNavbarEdit}
          onLogout={handleLogout}
          isVisible={page === "home"}
        />
      </div>

      {/* OTP Login */}
      {page === "login" && (
        <OTPLogin
          onSignup={handleSignup}
          onLogin={handleLogin}
          onBack={handleHome}
        />
      )}

      {/* Customer Signup */}
      {page === "signup" &&
        mobileNumber &&
        signupToken && (
          <Signup
            mobileNumber={mobileNumber}
            signupToken={signupToken}
            onLogin={handleLogin}
            onBack={handleBackToLogin}
          />
        )}

      {/* Customer Profile */}
      {page === "profile" && token && (
        <Profile
          token={token}
          onProfileLoaded={setCustomer}
          onEdit={handleEdit}
          onLogout={handleLogout}
          onBack={handleHome}
        />
      )}

      {/* Edit Customer Profile */}
      {page === "editProfile" &&
        token &&
        customer && (
          <EditProfile
            customer={customer}
            token={token}
            onSave={handleSave}
            onBack={() => setPage("profile")}
          />
        )}
    </>
  );
}

export default App;

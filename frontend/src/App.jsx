import { useState } from "react";

import OTPLogin from "./pages/OTPLogin";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";

function App() {
  const [page, setPage] = useState("login");
  const [mobileNumber, setMobileNumber] = useState("");
  const [signupToken, setSignupToken] = useState("");
  const [token, setToken] = useState("");
  const [customer, setCustomer] = useState(null);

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

  // Successful login or registration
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

  // Successful profile update
  const handleSave = (updatedCustomer) => {
    setCustomer(updatedCustomer);
    setPage("profile");
  };

  // Logout or return to login
  const handleLogout = () => {
    setToken("");
    setSignupToken("");
    setCustomer(null);
    setMobileNumber("");
    setPage("login");
  };

  // Login page
  if (page === "login") {
    return (
      <OTPLogin
        onSignup={handleSignup}
        onLogin={handleLogin}
      />
    );
  }

  // Signup page
  if (
    page === "signup" &&
    mobileNumber &&
    signupToken
  ) {
    return (
      <Signup
        mobileNumber={mobileNumber}
        signupToken={signupToken}
        onLogin={handleLogin}
        onBack={handleLogout}
      />
    );
  }

  // Profile page
  if (page === "profile" && token) {
    return (
      <Profile
        token={token}
        onEdit={handleEdit}
        onLogout={handleLogout}
      />
    );
  }

  // Edit profile page
  if (page === "editProfile" && token && customer) {
    return (
      <EditProfile
        customer={customer}
        token={token}
        onSave={handleSave}
        onBack={() => setPage("profile")}
      />
    );
  }

  return (
    <OTPLogin
      onSignup={handleSignup}
      onLogin={handleLogin}
    />
  );
}

export default App;
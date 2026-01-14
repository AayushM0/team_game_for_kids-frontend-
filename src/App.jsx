import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { RideProvider } from "./contexts/RideContext";
import Toast from "./components/Toast";

/* Landing */
import Landing from "./pages/Landing";

/* Auth */
import Login from "./pages/Auth/Login";
import LoginOtp from "./pages/Auth/LoginOtp";
import Signup from "./pages/Auth/Signup";
import SignupOtp from "./pages/Auth/SignupOtp";
import Otp from "./pages/Auth/Otp";

/* Rider */
import Home from "./pages/Rider/Home";
import RideOptions from "./pages/Rider/RideOptions";
import Searching from "./pages/Rider/Searching";
import Trip from "./pages/Rider/Trip";
import Payment from "./pages/Rider/Payment";
import History from "./pages/Rider/History";
import RideCompleted from './pages/Rider/RideCompleted';

/* Driver */
import DriverHome from "./pages/Driver/DriverHome";
import DriverRequests from "./pages/Driver/DriverRequests";
import DriverTrip from "./pages/Driver/DriverTrip";

/* Account */
import Account from "./pages/Account";

/* Admin */
import Admin from "./pages/Admin";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RideProvider>
          <>
            <Routes>
              {/* Landing */}
              <Route path="/" element={<Landing />} />

              {/* Auth - New Flow */}
              <Route path="/login" element={<Login />} />
              <Route path="/login-otp" element={<LoginOtp />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/signup-otp" element={<SignupOtp />} />
              
              {/* Auth - Legacy (for old OTP page) */}
              <Route path="/otp" element={<Otp />} />

              {/* Rider flow */}
              <Route path="/rider-home" element={<Home />} />
              <Route path="/ride-options" element={<RideOptions />} />
              <Route path="/searching" element={<Searching />} />
              <Route path="/trip" element={<Trip />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/ride-completed" element={<RideCompleted />} />
              <Route path="/history" element={<History />} />

              {/* Driver flow */}
              <Route path="/driver-home" element={<DriverHome />} />
              <Route path="/driver-requests" element={<DriverRequests />} />
              <Route path="/driver-trip" element={<DriverTrip />} />

              {/* Account */}
              <Route path="/account" element={<Account />} />

              {/* Admin */}
              <Route path="/admin" element={<Admin />} />
            </Routes>
            <Toast />
          </>
        </RideProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

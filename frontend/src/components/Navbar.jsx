import { useContext, useEffect, useState } from "react";

import {
  getCurrentUser,
  logout,
  getUserDetails,
} from "../services/authService";
import { AppContext } from "../contexts/contextAPI";
import UserInfo from "./UserInfo";
import LoginPopup from "./LoginPopup";

function Navbar() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [user, setUser] = useState(null);
  const { setIsLoggedIn } = useContext(AppContext);

  useEffect(() => {
    let isActive = true;

    const fetchUserDetails = async () => {
      const currentUser = getCurrentUser();
      if (!currentUser?.access) {
        setIsLoggedIn(false);
        return;
      }

      try {
        const userDetails = await getUserDetails();
        if (isActive) {
          setUser(userDetails);
          setIsLoggedIn(true);
        }
      } catch {
        logout();
        if (isActive) {
          setUser(null);
          setIsLoggedIn(false);
        }
      }
    };

    fetchUserDetails();
    return () => {
      isActive = false;
    };
  }, [setIsLoggedIn]);

  const handleAuthenticated = async () => {
    try {
      const userDetails = await getUserDetails();
      setUser(userDetails);
      setIsLoggedIn(true);
      setIsPopupOpen(false);
    } catch (error) {
      logout();
      setUser(null);
      setIsLoggedIn(false);
      throw error;
    }
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-mark" aria-hidden="true">C</span>
        <div>
          <h2>C-MAP</h2>
          <p>Grid mapping workspace</p>
        </div>
      </div>
      {user ? (
        <UserInfo user={user} handleLogout={handleLogout} />
      ) : (
        <button
          type="button"
          className="auth-trigger"
          onClick={() => setIsPopupOpen(true)}
        >
          Sign in
        </button>
      )}
      {isPopupOpen && (
        <LoginPopup
          onAuthenticated={handleAuthenticated}
          onClose={() => setIsPopupOpen(false)}
        />
      )}
    </header>
  );
}

export default Navbar;

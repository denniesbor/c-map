import { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";

import { login } from "../services/authService";
import { AppContext } from "../contexts/contextAPI";

function LoginPopup({ onAuthenticated, onClose }) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { username, setUsername, password, setPassword } = useContext(AppContext);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        setPassword("");
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSubmitting, onClose, setPassword]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(username.trim(), password);
      await onAuthenticated();
      setPassword("");
    } catch {
      setError("Login failed. Please check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    if (error) {
      setError(null);
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) {
      setError(null);
    }
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    setPassword("");
    onClose();
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  };

  return (
    <div className="auth-overlay" onMouseDown={handleBackdropClick}>
      <section
        className="auth-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button
          type="button"
          className="auth-close"
          onClick={handleClose}
          aria-label="Close sign in"
          disabled={isSubmitting}
        >
          &times;
        </button>

        <div className="auth-heading">
          <div className="auth-mark" aria-hidden="true">C</div>
          <div>
            <p className="auth-kicker">C-MAP workspace</p>
            <h2 id="auth-title">Welcome back</h2>
          </div>
        </div>

        <p className="auth-copy">
          Sign in to review and update substation markers.
        </p>

        <form className="auth-form" onSubmit={handleLogin}>
          <label htmlFor="auth-username">Username</label>
          <input
            id="auth-username"
            type="text"
            autoComplete="username"
            placeholder="Your username"
            value={username}
            onChange={handleUsernameChange}
            disabled={isSubmitting}
            autoFocus
            required
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={handlePasswordChange}
            disabled={isSubmitting}
            required
          />

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <div className="auth-actions">
            <button
              type="button"
              className="auth-secondary"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="auth-submit"
              disabled={isSubmitting || !username.trim() || !password}
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

LoginPopup.propTypes = {
  onAuthenticated: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default LoginPopup;


import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function LoginScreen({
  onLogin,
  onRegister,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    if (!email.trim() || !password) {
      setMessage("Enter your email and password.");
      return;
    }

    setMessage("");
    onLogin();
  }

  return (
    <main className="auth-screen">
      <div className="auth-heading">
        <p className="eyebrow">YOUR POSTURE COMPANION</p>
        <h1>Welcome back</h1>
        <p>A little balance, every day.</p>
      </div>

      <form className="auth-card" onSubmit={handleLogin}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="eye-button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
        </div>

        <button
          type="button"
          className="forgot-link"
          onClick={() => setShowReset(true)}
        >
          Forgot password?
        </button>

        {message && <p className="error-message">{message}</p>}

        <button type="submit" className="primary-button">
          Log in
        </button>
      </form>

      <section className="new-account">
        <h2>New here?</h2>
        <p>Build healthier habits, one day at a time.</p>
        <button
          type="button"
          className="tonal-button"
          onClick={onRegister}
        >
          Create an account
        </button>
        <p className="privacy-note">
          Your posture data stays private.
        </p>
      </section>

      {showReset && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h2>Reset password</h2>
            <p>Reset your password using your account email.</p>

            <label htmlFor="reset-email">Email address</label>
            <input
              id="reset-email"
              type="email"
              placeholder="Enter your email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />

            <button
              className="primary-button"
              onClick={() => {
                if (!resetEmail.includes("@")) {
                  setMessage("Enter a valid email address.");
                  setShowReset(false);
                  return;
                }
                setShowReset(false);
                setMessage(
                  "Demo only: password reset is not connected yet."
                );
              }}
            >
              Send reset link
            </button>

            <button
              className="tonal-button"
              onClick={() => setShowReset(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

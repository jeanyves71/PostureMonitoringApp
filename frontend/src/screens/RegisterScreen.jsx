
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

export default function RegisterScreen({ onBack, onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please complete all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    onRegister({ name, email });
  }

  return (
    <main className="auth-screen">
      <button
        className="back-link"
        type="button"
        onClick={onBack}
      >
        <ArrowLeft size={20} />
        Back to login
      </button>

      <div className="auth-heading">
        <p className="eyebrow">YOUR POSTURE COMPANION</p>
        <h1>Create your account</h1>
        <p>Start building healthier posture habits.</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Full name</label>
        <input
          id="register-name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label htmlFor="register-email">Email address</label>
        <input
          id="register-email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="register-password">Password</label>
        <div className="password-field register-password">
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="eye-button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label htmlFor="register-confirm">Confirm password</label>
        <input
          id="register-confirm"
          type="password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        {error && <p className="error-message">{error}</p>}

        <button className="primary-button" type="submit">
          Create account
        </button>
      </form>

      <div className="new-account">
        <p style={{ textAlign: "center" }}>
          Already have an account?
        </p>
        <button className="tonal-button" onClick={onBack}>
          Log in
        </button>
      </div>
    </main>
  );
}

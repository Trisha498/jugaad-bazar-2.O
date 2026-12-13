
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubmitted(true);
  };

  return (
    <section className="forgot-page">
      <div className="forgot-decoration forgot-decoration-one" />
      <div className="forgot-decoration forgot-decoration-two" />

      <div className="forgot-card">
        <div className="forgot-brand">
          <span className="forgot-brand-icon">
            <Sparkles size={21} />
          </span>
          <span>
            JUGAAD <span>BAZAR</span>
          </span>
        </div>

        {!submitted ? (
          <>
            <div className="forgot-icon">
              <Mail size={28} />
            </div>

            <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

            <h1>Forgot your password?</h1>

            <p className="forgot-description">
              No worries! Enter the email address associated with your
              account. We'll help you get back in.
            </p>

            <form className="forgot-form" onSubmit={handleSubmit}>
              <label htmlFor="forgot-email">Email address</label>

              <div className="forgot-input-wrap">
                <Mail size={18} />
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  autoComplete="email"
                />
              </div>

              {error && (
                <div className="forgot-error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="forgot-submit">
                Continue
                <ArrowRight size={18} />
              </button>
            </form>

            <Link to="/login" className="forgot-back">
              <ArrowLeft size={16} />
              Back to login
            </Link>
          </>
        ) : (
          <div className="forgot-success">
            <div className="forgot-success-icon">
              <CheckCircle2 size={34} />
            </div>

            <span className="forgot-eyebrow">REQUEST RECEIVED</span>

            <h1>Check your inbox</h1>

            <p>
              Your email address has been entered successfully. Once password
              recovery is connected to the backend, reset instructions will
              be sent to:
            </p>

            <div className="forgot-email-display">{email}</div>

            <button
              type="button"
              className="forgot-submit"
              onClick={() => {
                setSubmitted(false);
                setEmail("");
              }}
            >
              Try another email
              <ArrowRight size={18} />
            </button>

            <Link to="/login" className="forgot-back">
              <ArrowLeft size={16} />
              Back to login
            </Link>
          </div>
        )}

        <div className="forgot-security">
          <ShieldCheck size={17} />
          <span>Your account security matters to us.</span>
        </div>
      </div>
    </section>
  );
}

export default ForgotPassword;

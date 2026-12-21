import { useState } from "react";
import {
  ArrowRight, BookOpen, GraduationCap, LockKeyhole, Mail, Moon, ShieldCheck,
  Sparkles, Sun, UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeContext.jsx";
import { useAuth } from "./useAuth.js";
import "./AuthPage.css";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { theme, toggleTheme } = useTheme();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register, sessionError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const rememberMe = formData.get("rememberMe") === "on";

    try {
      if (isRegister) {
        await register({
          name: String(formData.get("name") || ""),
          email,
          password,
        });
      } else {
        await login(email, password, rememberMe);
      }
      navigate("/assistant", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Authentication failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <header className="site-nav">
        <Link className="auth-brand" to="/login" aria-label="CITEC AI home">
          <span className="auth-brand-icon"><GraduationCap size={24} /></span>
          <span>
            <strong>CITEC <span className="brand-accent">AI</span></strong>
            <small>School Assistant</small>
          </span>
        </Link>

        <nav className="site-nav-links" aria-label="Main navigation">
          <a href="#welcome">Welcome</a>
          <a href="#features">What you can ask</a>
        </nav>

        <div className="site-nav-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {isRegister ? (
            <Link className="nav-signin" to="/login">Sign in</Link>
          ) : (
            <Link className="nav-cta" to="/register">
              Get started <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </header>

      <section className="auth-story" aria-label="About CITEC AI">
        <div className="auth-story-content" id="welcome">
          <div className="auth-story-label"><Sparkles size={15} /> YOUR SCHOOL, SIMPLIFIED</div>
          <h1>Your CITEC journey, made simpler.</h1>
          <p>
            Welcome to your friendly guide for CITEC school information.
            Find helpful answers about academic programmes, admissions and more.
          </p>
          <div className="auth-feature-list" id="features">
            <div className="auth-feature">
              <span className="auth-feature-icon"><BookOpen size={18} /></span>
              <span>
                <strong>School information in one place</strong>
                <small>Ask about programmes, admissions and campus details.</small>
              </span>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon"><ShieldCheck size={18} /></span>
              <span>
                <strong>Helpful, source-linked answers</strong>
                <small>Explore public CITEC information with references.</small>
              </span>
            </div>
          </div>
        </div>

        <div className="auth-story-footer">
          <GraduationCap size={17} />
          <span>Here to help you navigate your CITEC journey</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <span className="auth-eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</span>
          <h2>{isRegister ? "Create your account" : "Sign in to your account"}</h2>
          <p className="auth-intro">
            {isRegister
              ? "Join CITEC AI to make finding school information easier."
              : "Enter your details to continue to CITEC AI."}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="auth-field">
                <span>Full name</span>
                <span className="auth-input-wrap">
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    autoComplete="name"
                    name="name"
                    placeholder="Your full name"
                    required
                  />
                </span>
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <span className="auth-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  autoComplete="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </span>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <span className="auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  name="password"
                  placeholder="At least 8 characters"
                  required
                  type="password"
                />
              </span>
            </label>

            {isRegister && (
              <label className="auth-terms">
                <input required type="checkbox" />
                <span>I agree to use CITEC AI responsibly.</span>
              </label>
            )}

            {!isRegister && (
              <div className="auth-form-options">
                <label className="auth-remember">
                  <input name="rememberMe" type="checkbox" />
                  <span>Remember me</span>
                </label>
              </div>
            )}

            <button className="auth-submit" disabled={isSubmitting} type="submit">
              {isSubmitting
                ? (isRegister ? "Creating account..." : "Signing in...")
                : (isRegister ? "Create account" : "Sign in")}
              <ArrowRight size={17} />
            </button>
            {(error || sessionError) && (
              <p className="auth-notice" role="alert">{error || sessionError}</p>
            )}
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to CITEC AI?"}{" "}
            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

export default function AuthModal({ authState, isOpen, onClose, onSubmit }) {
  const [mode, setMode] = useState("signin");
  const [formState, setFormState] = useState(initialForm);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setFormState(initialForm);
      setErrorMessage("");
    }
  }, [isOpen, mode]);

  if (!isOpen) {
    return null;
  }

  const heading =
    mode === "signin" ? "Sign in to SwiftCart" : "Create your SwiftCart account";

  return (
    <>
      <button
        className="modal-backdrop"
        type="button"
        aria-label="Close authentication dialog"
        onClick={onClose}
      />
      <section className="auth-modal" aria-modal="true" role="dialog" aria-labelledby="auth-title">
        <div className="auth-toggle" aria-label="Authentication mode">
          <button
            type="button"
            className={mode === "signin" ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "signup" ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("signup")}
          >
            Create account
          </button>
        </div>

        <div className="auth-panel">
          <button className="auth-close" type="button" onClick={onClose} aria-label="Close">
            x
          </button>
          <p className="auth-kicker">SwiftCart account</p>
          <h2 id="auth-title">{heading}</h2>
          <p className="auth-copy">
            {mode === "signin"
              ? "Use your details to continue shopping and keep your cart ready."
              : "Create a local account experience for now. We can connect the backend later."}
          </p>

          <form
            className="auth-form"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                setErrorMessage("");
                await onSubmit({
                  mode,
                  ...formState,
                });
              } catch (error) {
                setErrorMessage(error.message || "Unable to sign in right now.");
              }
            }}
          >
            {mode === "signup" ? (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(event) =>
                    setFormState((current) => ({ ...current, name: event.target.value }))
                  }
                  placeholder="Enter your full name"
                  required
                />
              </label>
            ) : null}

            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                value={formState.email}
                onChange={(event) =>
                  setFormState((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="Enter your email"
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                value={formState.password}
                onChange={(event) =>
                  setFormState((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="Enter your password"
                required
              />
            </label>

            <button className="auth-submit" type="submit">
              {mode === "signin" ? "Continue to account" : "Create account"}
            </button>
          </form>

          {errorMessage ? <p className="auth-error">{errorMessage}</p> : null}

          {authState.isAuthenticated ? (
            <div className="auth-status">
              Signed in as <strong>{authState.displayName}</strong>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}

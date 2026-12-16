/*import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";
import TransitionOverlay from "../components/TransitionOverlay";

function Register() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await registerUser(name.trim(), email.trim(), password);

            setTimeout(() => {
                navigate("/dashboard", { replace: true });
            }, 850);

        } catch (err) {
            setLoading(false);

            const errorMessages = {
                "auth/email-already-in-use": "This email is already registered.",
                "auth/invalid-email": "Please enter a valid email address.",
                "auth/weak-password": "Please choose a stronger password.",
                "auth/network-request-failed": "Network error. Check your connection."
            };

            setError(
                errorMessages[err.code] ||
                "Unable to create your account. Please try again."
            );
        }
    };

    if (isAuthenticated) {
        navigate("/dashboard", { replace: true });
        return null;
    }

    return (
        <div className="auth-page">

            <TransitionOverlay show={loading} />

            <div className="cyber-card">

                <div className="glow-border"></div>

                <div className="auth-content">

                    <h1>Create Account</h1>

                    <p className="subtitle">
                        Join HealthSphere AI
                    </p>

                    <form onSubmit={handleRegister}>

                        <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoComplete="name"
                            required
                        />

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />

                        <div className="password-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                minLength={6}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                        <input
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="auth-btn"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Register"}
                        </button>

                    </form>

                    <p className="switch-text">
                        Already have an account?

                        <Link to="/login" className="link-button">
                            Login
                        </Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;
*/

import { useState, useRef, useEffect } from "react";
import {
    Link,
    useNavigate,
    Navigate
} from "react-router-dom";

import {
    UserPlus,
    ShieldCheck,
    Cpu,
    Eye,
    EyeOff,
    Lock,
    Mail,
    User,
    CheckCircle2
} from "lucide-react";

import { registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";
import TransitionOverlay from "../components/TransitionOverlay";

function Register() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const cardRef = useRef(null);

    const targetRef = useRef({
        rx: 0,
        ry: 0,
        mx: 50,
        my: 50
    });

    const currentRef = useRef({
        rx: 0,
        ry: 0,
        mx: 50,
        my: 50
    });

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeField, setActiveField] = useState(null);

    // Smooth 3D card animation
    useEffect(() => {
        let rafId;

        const animatePhysics = () => {
            const card = cardRef.current;

            if (card) {
                const ease = 0.09;

                currentRef.current.rx +=
                    (targetRef.current.rx - currentRef.current.rx) * ease;

                currentRef.current.ry +=
                    (targetRef.current.ry - currentRef.current.ry) * ease;

                currentRef.current.mx +=
                    (targetRef.current.mx - currentRef.current.mx) * 0.14;

                currentRef.current.my +=
                    (targetRef.current.my - currentRef.current.my) * 0.14;

                const { rx, ry, mx, my } = currentRef.current;

                card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
                card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
                card.style.setProperty("--mx", `${mx.toFixed(1)}%`);
                card.style.setProperty("--my", `${my.toFixed(1)}%`);

                card.style.setProperty(
                    "--sx",
                    `${(-ry * 2.4).toFixed(1)}px`
                );

                card.style.setProperty(
                    "--sy",
                    `${(rx * 2.4 + 28).toFixed(1)}px`
                );
            }

            rafId = requestAnimationFrame(animatePhysics);
        };

        rafId = requestAnimationFrame(animatePhysics);

        return () => cancelAnimationFrame(rafId);
    }, []);

    // Mouse movement effect
    const handleMouseMove = (e) => {
        const card = cardRef.current;

        if (!card) return;

        const rect = card.getBoundingClientRect();

        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;

        targetRef.current = {
            rx: (relY - 0.5) * -10,
            ry: (relX - 0.5) * 10,
            mx: relX * 100,
            my: relY * 100
        };
    };

    // Reset card position
    const handleMouseLeave = () => {
        targetRef.current = {
            rx: 0,
            ry: 0,
            mx: 50,
            my: 50
        };
    };

    // Registration handler
    const handleRegister = async (e) => {
        e.preventDefault();

        setError("");

        if (!name.trim()) {
            setError("Please enter your full name.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await registerUser(
                name.trim(),
                email.trim(),
                password
            );

            navigate("/dashboard", { replace: true });

        } catch (err) {
            setLoading(false);

            const errorMessages = {
                "auth/email-already-in-use":
                    "This email is already registered.",

                "auth/invalid-email":
                    "Please enter a valid email address.",

                "auth/weak-password":
                    "Please choose a stronger password.",

                "auth/network-request-failed":
                    "Network error. Check your connection."
            };

            setError(
                errorMessages[err.code] ||
                "Unable to create your account. Please try again."
            );
        }
    };

    // Redirect authenticated users
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="auth-page">

            <TransitionOverlay show={loading} />

            {/* Ambient Floating Satellites */}
            <div
                className="auth-floating-satellites"
                aria-hidden="true"
            >
                <div className="satellite-pill sat-one">
                    <span className="sat-led"></span>
                    <ShieldCheck size={14} />
                    <span>Zero-Trust Clinical Vault</span>
                </div>

                <div className="satellite-pill sat-two">
                    <span className="sat-led purple"></span>
                    <Cpu size={14} />
                    <span>Bio-Neural Core Ready</span>
                </div>
            </div>

            {/* 3D Registration Card */}
            <div className="cyber-card-stage">

                <div
                    ref={cardRef}
                    className={`cyber-card ${activeField ? "is-focused" : ""
                        }`}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                >
                    <div className="glow-border"></div>

                    <div className="glass-refraction"></div>

                    <div className="cursor-spotlight"></div>

                    <div className="auth-content">

                        {/* Holographic Core */}
                        <div
                            className="holo-core-wrapper"
                            aria-hidden="true"
                        >
                            <div className="holo-ambient-halo"></div>

                            <div className="holo-ring ring-outer">
                                <span className="orbit-node node-cyan"></span>
                            </div>

                            <div className="holo-ring ring-middle">
                                <span className="orbit-node node-violet"></span>
                            </div>

                            <div className="holo-orb">
                                <UserPlus
                                    size={25}
                                    strokeWidth={2.3}
                                />
                            </div>
                        </div>

                        <h1>Create Account</h1>

                        <p className="subtitle">
                            Join HealthSphere AI
                        </p>

                        <form onSubmit={handleRegister}>

                            {/* Full Name */}
                            <div
                                className={`input-3d-group ${activeField === "name"
                                        ? "focused"
                                        : ""
                                    }`}
                            >
                                <User
                                    size={16}
                                    className="field-icon"
                                />

                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    onFocus={() =>
                                        setActiveField("name")
                                    }
                                    onBlur={() =>
                                        setActiveField(null)
                                    }
                                    autoComplete="name"
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div
                                className={`input-3d-group ${activeField === "email"
                                        ? "focused"
                                        : ""
                                    }`}
                            >
                                <Mail
                                    size={16}
                                    className="field-icon"
                                />

                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    onFocus={() =>
                                        setActiveField("email")
                                    }
                                    onBlur={() =>
                                        setActiveField(null)
                                    }
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            {/* Password */}
                            <div
                                className={`password-wrapper input-3d-group ${activeField === "password"
                                        ? "focused"
                                        : ""
                                    }`}
                            >
                                <Lock
                                    size={16}
                                    className="field-icon"
                                />

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    onFocus={() =>
                                        setActiveField("password")
                                    }
                                    onBlur={() =>
                                        setActiveField(null)
                                    }
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={16} />
                                    ) : (
                                        <Eye size={16} />
                                    )}
                                </button>
                            </div>

                            {/* Confirm Password */}
                            <div
                                className={`input-3d-group ${activeField === "confirm"
                                        ? "focused"
                                        : ""
                                    }`}
                            >
                                <CheckCircle2
                                    size={16}
                                    className="field-icon"
                                />

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm Password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    onFocus={() =>
                                        setActiveField("confirm")
                                    }
                                    onBlur={() =>
                                        setActiveField(null)
                                    }
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                            {/* Error Message */}
                            {error && (
                                <p className="auth-error">
                                    {error}
                                </p>
                            )}

                            {/* Register Button */}
                            <button
                                type="submit"
                                className="auth-btn"
                                disabled={loading}
                            >
                                <span>
                                    {loading
                                        ? "Creating Account..."
                                        : "Register"}
                                </span>
                            </button>

                        </form>

                        {/* Login Redirect */}
                        <p className="switch-text">
                            Already have an account?

                            <Link
                                to="/login"
                                className="link-button"
                            >
                                Login
                            </Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;

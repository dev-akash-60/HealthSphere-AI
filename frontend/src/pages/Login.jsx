/*import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";
import TransitionOverlay from "../components/TransitionOverlay";

function Login() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            await loginUser(email.trim(), password);

            setTimeout(() => {
                navigate("/dashboard", { replace: true });
            }, 850);

        } catch (err) {
            setLoading(false);

            const errorMessages = {
                "auth/invalid-email": "Please enter a valid email address.",
                "auth/invalid-credential": "Incorrect email or password.",
                "auth/user-not-found": "No account found with this email.",
                "auth/wrong-password": "Incorrect password.",
                "auth/too-many-requests": "Too many attempts. Try again later.",
                "auth/network-request-failed": "Network error. Check your connection."
            };

            setError(
                errorMessages[err.code] ||
                "Unable to login. Please try again."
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

                    <h1>Welcome Back</h1>

                    <p className="subtitle">
                        Login to HealthSphere AI
                    </p>

                    <form onSubmit={handleLogin}>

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
                                autoComplete="current-password"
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

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="auth-btn"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    <p className="switch-text">
                        Don't have an account?

                        <Link to="/register" className="link-button">
                            Register
                        </Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;
*/


import { useState, useRef, useEffect } from "react";
import {
    useNavigate,
    Link,
    Navigate
} from "react-router-dom";

import {
    Activity,
    ShieldCheck,
    Cpu,
    Eye,
    EyeOff,
    Lock,
    Mail
} from "lucide-react";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";
import TransitionOverlay from "../components/TransitionOverlay";

function Login() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const cardRef = useRef(null);

    const targetRef = useRef({
        rx: 0,
        ry: 0,
        mx: 50,
        my: 50,
        active: false
    });

    const currentRef = useRef({
        rx: 0,
        ry: 0,
        mx: 50,
        my: 50
    });

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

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

                // Dynamic shadow movement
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

    // Mouse movement
    const handleMouseMove = (e) => {
        const card = cardRef.current;

        if (!card) return;

        const rect = card.getBoundingClientRect();

        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;

        targetRef.current = {
            rx: (relY - 0.5) * -11,
            ry: (relX - 0.5) * 11,
            mx: relX * 100,
            my: relY * 100,
            active: true
        };
    };

    // Reset card position
    const handleMouseLeave = () => {
        targetRef.current = {
            rx: 0,
            ry: 0,
            mx: 50,
            my: 50,
            active: false
        };
    };

    // Login handler
    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            await loginUser(email.trim(), password);

            navigate("/dashboard", { replace: true });

        } catch (err) {
            setLoading(false);

            const errorMessages = {
                "auth/invalid-email":
                    "Please enter a valid email address.",

                "auth/invalid-credential":
                    "Incorrect email or password.",

                "auth/user-not-found":
                    "No account found with this email.",

                "auth/wrong-password":
                    "Incorrect password.",

                "auth/too-many-requests":
                    "Too many attempts. Try again later.",

                "auth/network-request-failed":
                    "Network error. Check your connection."
            };

            setError(
                errorMessages[err.code] ||
                "Unable to login. Please try again."
            );
        }
    };

    // Redirect already authenticated users
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="auth-page">

            <TransitionOverlay show={loading} />

            {/* Floating Satellites */}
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

                    <span>Bio-Neural Core Active</span>
                </div>
            </div>

            {/* 3D Login Card */}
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

                        {/* Holographic Medical Core */}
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
                                <div className="orb-catchlight"></div>

                                <Activity
                                    size={26}
                                    strokeWidth={2.3}
                                />
                            </div>
                        </div>

                        <h1>Welcome Back</h1>

                        <p className="subtitle">
                            Sign in to HealthSphere AI
                        </p>

                        <form onSubmit={handleLogin}>

                            {/* Email Input */}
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

                            {/* Password Input */}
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
                                    autoComplete="current-password"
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

                            {/* Error Message */}
                            {error && (
                                <p className="auth-error">
                                    {error}
                                </p>
                            )}

                            {/* Login Button */}
                            <button
                                type="submit"
                                className="auth-btn"
                                disabled={loading}
                            >
                                <span>
                                    {loading
                                        ? "Authenticating..."
                                        : "Login"}
                                </span>
                            </button>

                        </form>

                        {/* Register Redirect */}
                        <p className="switch-text">
                            Don't have an account?

                            <Link
                                to="/register"
                                className="link-button"
                            >
                                Register
                            </Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;

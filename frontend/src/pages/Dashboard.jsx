import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    computeDashboardMetrics,
    recordAIActivity,
} from "../utils/healthStats";
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    Bell,
    Bot,
    Brain,
    CalendarDays,
    CheckCircle2,
    HeartPulse,
    Image as ImageIcon,
    Info,
    ScanLine,
    ShieldCheck,
    Sparkles,
    Stethoscope,
    UserRound,
    Utensils,
    Zap,
} from "lucide-react";

const MODULES = [
    {
        id: "symptoms",
        title: "Symptom Prediction",
        description: "Explore possible conditions based on the symptoms you enter.",
        icon: Activity,
        path: "/symptoms",
        category: "AI DIAGNOSTICS",
        tone: "violet",
    },
    {
        id: "doctor",
        title: "Doctor Appointment",
        description: "Discover medical specialists, compare consultation options, and book appointments.",
        icon: Stethoscope,
        path: "/doctor",
        category: "HEALTHCARE SERVICES",
        tone: "cyan",
    },
    {
        id: "xray-analysis",
        title: "X-Ray Analysis",
        description: "Upload an X-ray image for AI-assisted image analysis.",
        icon: ScanLine,
        path: "/xray-analysis",
        category: "COMPUTER VISION",
        tone: "blue",
    },
    {
        id: "skin-disease",
        title: "Skin Detection",
        description: "Explore skin-image analysis with your AI healthcare tools.",
        icon: ImageIcon,
        path: "/skin-disease",
        category: "IMAGE ANALYSIS",
        tone: "pink",
    },
    {
        id: "chatbot",
        title: "AI Assistant",
        description: "Ask health-related questions through your digital assistant.",
        icon: Bot,
        path: "/chatbot",
        category: "SMART ASSISTANT",
        tone: "green",
    },
    {
        id: "diet-planner",
        title: "Diet Planner",
        description: "Generate personalized nutrition targets, explore balanced meals, and build an AI-assisted daily diet plan.",
        icon: Utensils,
        path: "/diet-planner",
        category: "AI NUTRITION",
        tone: "amber",
    },
];

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 22 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: "easeOut" },
    },
};

function useRafTilt(maxTilt, disabled, varPrefix = "") {
    const ref = useRef(null);
    const rafRef = useRef(null);

    useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

    const onMouseMove = useCallback(
        (e) => {
            if (disabled) return;
            const el = ref.current;
            if (!el) return;

            const clientX = e.clientX;
            const clientY = e.clientY;

            cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(() => {
                const rect = el.getBoundingClientRect();
                if (!rect.width || !rect.height) return;

                const relX = (clientX - rect.left) / rect.width;
                const relY = (clientY - rect.top) / rect.height;

                const rx = ((relY - 0.5) * -maxTilt * 2).toFixed(2);
                const ry = ((relX - 0.5) * maxTilt * 2).toFixed(2);

                el.style.setProperty(`--${varPrefix}rx`, `${rx}deg`);
                el.style.setProperty(`--${varPrefix}ry`, `${ry}deg`);
                el.style.setProperty(`--${varPrefix}mx`, `${(relX * 100).toFixed(1)}%`);
                el.style.setProperty(`--${varPrefix}my`, `${(relY * 100).toFixed(1)}%`);
            });
        },
        [disabled, maxTilt, varPrefix]
    );

    const onMouseLeave = useCallback(() => {
        cancelAnimationFrame(rafRef.current);
        const el = ref.current;
        if (!el) return;
        el.style.setProperty(`--${varPrefix}rx`, "0deg");
        el.style.setProperty(`--${varPrefix}ry`, "0deg");
        el.style.setProperty(`--${varPrefix}mx`, "50%");
        el.style.setProperty(`--${varPrefix}my`, "50%");
    }, [varPrefix]);

    return { ref, onMouseMove, onMouseLeave };
}

function Interactive3DCard({ children, className = "", maxTilt = 7, variants, disabled, ...rest }) {
    const { ref, onMouseMove, onMouseLeave } = useRafTilt(maxTilt, disabled);

    return (
        <motion.article
            ref={ref}
            className={`tilt-3d-surface ${className}`}
            variants={variants}
            whileTap={disabled ? undefined : { scale: 0.985 }}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
            {...rest}
        >
            <div className="tilt-3d-spotlight" aria-hidden="true" />
            {children}
        </motion.article>
    );
}

function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const prefersReducedMotion = useReducedMotion();

    // Passes "h" prefix to match CSS vars --hrx, --hry, --hmx, --hmy on .hero-visual
    const heroTilt = useRafTilt(7, prefersReducedMotion, "h");

    const [metrics, setMetrics] = useState(() => computeDashboardMetrics());
    const [avatarError, setAvatarError] = useState(false);
    const [corePulseBoost, setCorePulseBoost] = useState(false);

    useEffect(() => {
        setAvatarError(false);
    }, [user?.photoURL]);

    const firstName = user?.displayName?.split(" ")[0];

    const initials = useMemo(() => {
        const source = user?.displayName || user?.email || "";
        if (!source) return null;
        return source
            .split(/[\s@]+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    }, [user?.displayName, user?.email]);

    useEffect(() => {
        const syncMetrics = () => setMetrics(computeDashboardMetrics());

        window.addEventListener("focus", syncMetrics);
        window.addEventListener("storage", syncMetrics);
        window.addEventListener("healthsphere:stats-updated", syncMetrics);

        return () => {
            window.removeEventListener("focus", syncMetrics);
            window.removeEventListener("storage", syncMetrics);
            window.removeEventListener("healthsphere:stats-updated", syncMetrics);
        };
    }, []);

    const dynamicStats = useMemo(
        () => [
            {
                title: "Health Score",
                value: metrics.healthScore,
                detail: metrics.healthScoreDetail,
                icon: HeartPulse,
                tone: "violet",
                onClick: () => navigate("/profile"),
            },
            {
                title: "AI Predictions",
                value: metrics.predictionsValue,
                detail: metrics.predictionsDetail,
                icon: Brain,
                tone: "cyan",
                onClick: () => navigate("/symptoms"),
            },
            {
                title: "Appointments",
                value: metrics.appointmentsValue,
                detail: metrics.appointmentsDetail,
                icon: CalendarDays,
                tone: "pink",
                onClick: () => navigate("/my-appointments"),
            },
            {
                title: "Risk Level",
                value: metrics.riskLevel,
                detail: metrics.riskDetail,
                icon: ShieldCheck,
                tone: metrics.riskTone,
                onClick: () => navigate("/symptoms"),
            },
        ],
        [metrics, navigate]
    );

    const handleOpenModule = useCallback(
        (mod) => {
            recordAIActivity({ module: mod.id, incrementPrediction: false });
            navigate(mod.path);
        },
        [navigate]
    );

    return (
        <main className="dashboard-container">
            <div className="dashboard-background-glow dashboard-glow-one" aria-hidden="true" />
            <div className="dashboard-background-glow dashboard-glow-two" aria-hidden="true" />
            <div className="dashboard-grid-overlay" aria-hidden="true" />

            {/* Top Navigation */}
            <motion.nav
                className="dashboard-navbar"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
            >
                <button
                    type="button"
                    className="dashboard-brand"
                    onClick={() => navigate("/dashboard")}
                    aria-label="HealthSphere AI home"
                >
                    <span className="brand-mark">
                        <HeartPulse size={25} strokeWidth={2.2} />
                        <span className="brand-mark-dot" />
                    </span>
                    <span className="brand-copy">
                        <span className="brand-name">
                            HealthSphere<span> AI</span>
                        </span>
                        <span className="brand-caption">INTELLIGENT HEALTHCARE</span>
                    </span>
                </button>

                <div className="navbar-center">
                    <span className="navbar-active-dot" />
                    Your Health Workspace
                </div>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="nav-icon-button about-action"
                        onClick={() => navigate("/about")}
                        aria-label="About HealthSphere AI"
                        title="About HealthSphere AI"
                    >
                        <Info size={18} />
                    </button>

                    <button
                        type="button"
                        className="nav-icon-button notification-action"
                        aria-label="Notifications"
                        title="Notifications"
                        onClick={() => navigate("/notifications")}
                    >
                        <Bell size={18} />
                        <span className="notification-dot" />
                    </button>

                    <button
                        type="button"
                        className="nav-icon-button appointments-action"
                        onClick={() => navigate("/my-appointments")}
                        aria-label="My Appointments"
                        title="My Appointments"
                    >
                        <CalendarDays size={18} />
                    </button>

                    <button
                        type="button"
                        className="profile-button"
                        onClick={() => navigate("/profile")}
                        aria-label="Open profile"
                    >
                        <span className="profile-avatar">
                            {user?.photoURL && !avatarError ? (
                                <img
                                    src={user.photoURL}
                                    alt={user.displayName || "User profile"}
                                    className="profile-avatar-img"
                                    onError={() => setAvatarError(true)}
                                />
                            ) : initials ? (
                                <span className="profile-avatar-initials">{initials}</span>
                            ) : (
                                <UserRound size={18} />
                            )}
                        </span>
                        <span className="profile-button-text">
                            {firstName || "My Profile"}
                        </span>
                        <ArrowUpRight size={15} className="profile-arrow" />
                    </button>
                </div>
            </motion.nav>

            {/* Hero Section */}
            <motion.section
                className="dashboard-hero"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
            >
                <div className="hero-copy">
                    <div className="hero-eyebrow">
                        <Sparkles size={15} />
                        <span>
                            {firstName
                                ? `WELCOME BACK, ${firstName.toUpperCase()}`
                                : "YOUR PERSONAL AI HEALTH SPACE"}
                        </span>
                    </div>

                    <h1 className="hero-statement">
                        The Future Of
                        <br />
                        <span className="hero-gradient-text">a smarter perspective.</span>
                    </h1>

                    <p className="hero-description">
                        Discover your health insights with intelligent tools designed to explore
                        symptoms, access medical assistance, and connect with healthcare professionals.
                    </p>

                    <div className="hero-buttons">
                        <motion.button
                            type="button"
                            className="premium-button primary-button"
                            whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.015 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                            onClick={() => navigate("/symptoms")}
                        >
                            <span className="button-icon-wrap">
                                <Zap size={18} fill="currentColor" />
                            </span>
                            Start Health Analysis
                            <ArrowRight size={18} className="button-arrow" />
                        </motion.button>

                        <motion.button
                            type="button"
                            className="premium-button secondary-button"
                            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                            onClick={() => navigate("/chatbot")}
                        >
                            <Bot size={19} />
                            Talk to AI Assistant
                        </motion.button>
                    </div>

                    <div className="hero-trust-row">
                        <span className="trust-icon">
                            <ShieldCheck size={16} />
                        </span>
                        <span>Designed for smarter health exploration</span>
                        <span className="trust-separator">•</span>
                        <span className="trust-highlight">AI-powered tools</span>
                    </div>
                </div>

                {/* Interactive 3D Volumetric AI Bio-Sphere Stage */}
                <div
                    ref={heroTilt.ref}
                    className={`hero-visual hero-visual-3d ${corePulseBoost ? "is-boosted" : ""}`}
                    onMouseMove={heroTilt.onMouseMove}
                    onMouseLeave={heroTilt.onMouseLeave}
                >
                    <div className="hero-visual-spotlight" aria-hidden="true" />

                    <div className="visual-top-label">
                        <span className="visual-live-dot" />
                        HEALTHSPHERE AI • 3D BIO-CORE
                    </div>

                    <div className="orbit-scene orbit-scene-3d">
                        <div className="orbit orbit-outer gyro-ring-1" />
                        <div className="orbit orbit-middle gyro-ring-2" />
                        <div className="orbit orbit-inner gyro-ring-3" />

                        <button
                            type="button"
                            className="orbit-node orbit-node-one"
                            onClick={() => navigate("/symptoms")}
                            aria-label="Open Symptom Prediction"
                            title="Symptom Diagnostics"
                        >
                            <HeartPulse size={19} />
                        </button>

                        <button
                            type="button"
                            className="orbit-node orbit-node-two"
                            onClick={() => navigate("/xray-analysis")}
                            aria-label="Open X-Ray Analysis"
                            title="Neural Vision"
                        >
                            <Brain size={18} />
                        </button>

                        <button
                            type="button"
                            className="orbit-node orbit-node-three"
                            onClick={() => navigate("/chatbot")}
                            aria-label="Open AI Assistant"
                            title="Live Vitals AI"
                        >
                            <Activity size={18} />
                        </button>

                        <div className="core-glow" />

                        <button
                            type="button"
                            className="core-circle volumetric-sphere"
                            aria-pressed={corePulseBoost}
                            aria-label="Toggle diagnostic core pulse"
                            onClick={() => setCorePulseBoost((prev) => !prev)}
                        >
                            <div className="sphere-specular-glint" />
                            <div className="core-circle-inner">
                                <HeartPulse size={46} strokeWidth={1.75} />
                            </div>
                        </button>
                    </div>

                    <button
                        type="button"
                        className="visual-bottom-card"
                        onClick={() => navigate("/symptoms")}
                    >
                        <div className="visual-bottom-icon">
                            <Sparkles size={17} />
                        </div>
                        <div className="visual-bottom-copy">
                            <strong>Intelligence meets wellness</strong>
                            <span>
                                {corePulseBoost
                                    ? "Diagnostic scan boosted • Click node"
                                    : "Interactive 3D healthcare ecosystem"}
                            </span>
                        </div>
                        <ArrowUpRight size={17} className="visual-bottom-arrow" />
                    </button>

                    <div className="floating-chip floating-chip-top">
                        <span className="chip-pulse" />
                        AI tools ready
                    </div>

                    <div className="floating-chip floating-chip-bottom">
                        <CheckCircle2 size={15} />
                        Unified workspace
                    </div>
                </div>
            </motion.section>

            {/* Overview Heading */}
            <motion.div
                className="dashboard-section-heading"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <div>
                    <span className="section-eyebrow">YOUR OVERVIEW</span>
                    <h2>
                        Health at a glance<span>.</span>
                    </h2>
                    <p>Live metrics updated automatically from your workspace activity.</p>
                </div>
                <div className="overview-badge">
                    <Activity size={16} />
                    <span>Live activity sync</span>
                </div>
            </motion.div>

            {/* Interactive 3D Statistics Cards */}
            <motion.section
                className="stats-grid"
                variants={containerVariants}
                initial={prefersReducedMotion ? false : "hidden"}
                animate="visible"
            >
                {dynamicStats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <Interactive3DCard
                            key={stat.title}
                            className={`dashboard-stat-card tone-${stat.tone}`}
                            variants={itemVariants}
                            maxTilt={6}
                            disabled={prefersReducedMotion}
                            onClick={stat.onClick}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    stat.onClick();
                                }
                            }}
                        >
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <Icon size={21} strokeWidth={1.9} />
                                </div>
                                <span className="stat-mini-icon">
                                    <ArrowUpRight size={17} />
                                </span>
                            </div>
                            <p className="stat-title">{stat.title}</p>
                            <div className="stat-value">{stat.value}</div>
                            <p className="stat-detail">{stat.detail}</p>
                            <div className="stat-bottom-line">
                                <span />
                            </div>
                        </Interactive3DCard>
                    );
                })}
            </motion.section>

            {/* Interactive 3D Healthcare Modules */}
            <section className="modules-section">
                <motion.div
                    className="dashboard-section-heading modules-heading"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.5 }}
                >
                    <div>
                        <span className="section-eyebrow">EXPLORE THE PLATFORM</span>
                        <h2>
                            Your AI health toolkit<span>.</span>
                        </h2>
                        <p>Choose a module to get started with your health journey.</p>
                    </div>
                    <div className="module-count">
                        <span>{String(MODULES.length).padStart(2, "0")}</span>
                        <div>
                            <strong>Healthcare modules</strong>
                            <small>One connected platform</small>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="modules-grid"
                    variants={containerVariants}
                    initial={prefersReducedMotion ? false : "hidden"}
                    whileInView="visible"
                    viewport={{ once: true, amount: "some" }}
                >
                    {MODULES.map((module, index) => {
                        const Icon = module.icon;
                        return (
                            <Interactive3DCard
                                key={module.id}
                                className={`module-card module-${module.tone}`}
                                variants={itemVariants}
                                maxTilt={6}
                                disabled={prefersReducedMotion}
                                onClick={() => handleOpenModule(module)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleOpenModule(module);
                                    }
                                }}
                                aria-label={`Open ${module.title}`}
                            >
                                <div className="module-card-top">
                                    <div className="module-icon">
                                        <Icon size={24} strokeWidth={1.8} />
                                    </div>
                                    <span className="module-index">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <span className="module-category">{module.category}</span>
                                <h3>{module.title}</h3>
                                <p>{module.description}</p>
                                <div className="module-card-footer">
                                    <span>Explore module</span>
                                    <span className="module-arrow">
                                        <ArrowUpRight size={18} />
                                    </span>
                                </div>
                                <div className="module-card-shine" />
                            </Interactive3DCard>
                        );
                    })}
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="dashboard-footer">
                <div className="footer-brand-mark">
                    <HeartPulse size={17} />
                </div>
                <p>
                    <strong>HealthSphere AI</strong>
                    <span>Intelligent tools for your healthcare journey.</span>
                </p>
                <span className="footer-disclaimer">
                    AI insights are informational and are not a substitute for professional medical advice.
                </span>
            </footer>
        </main>
    );
}

export default Dashboard;
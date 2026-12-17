import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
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
    Image,
    Info,
    ScanLine,
    ShieldCheck,
    Sparkles,
    Stethoscope,
    UserRound,
    Utensils,
    Zap,
} from "lucide-react";

// Healthcare modules
const modules = [
    {
        id: "symptoms",
        title: "Symptom Prediction",
        description:
            "Explore possible conditions based on the symptoms you enter.",
        icon: Activity,
        path: "/symptoms",
        category: "AI DIAGNOSTICS",
        tone: "violet",
    },
    {
        id: "doctor",
        title: "Doctor Appointment",
        description:
            "Discover medical specialists, compare consultation options, and book appointments.",
        icon: Stethoscope,
        path: "/doctor",
        category: "HEALTHCARE SERVICES",
        tone: "cyan",
    },
    {
        id: "xray-analysis",
        title: "X-Ray Analysis",
        description:
            "Upload an X-ray image for AI-assisted image analysis.",
        icon: ScanLine,
        path: "/xray-analysis",
        category: "COMPUTER VISION",
        tone: "blue",
    },
    {
        id: "skin-disease",
        title: "Skin Detection",
        description:
            "Explore skin-image analysis with your AI healthcare tools.",
        icon: Image,
        path: "/skin-disease",
        category: "IMAGE ANALYSIS",
        tone: "pink",
    },
    {
        id: "chatbot",
        title: "AI Assistant",
        description:
            "Ask health-related questions through your digital assistant.",
        icon: Bot,
        path: "/chatbot",
        category: "SMART ASSISTANT",
        tone: "green",
    },
    {
        id: "diet-planner",
        title: "Diet Planner",
        description:
            "Generate personalized nutrition targets, explore balanced meals, and build an AI-assisted daily diet plan.",
        icon: Utensils,
        path: "/diet-planner",
        category: "AI NUTRITION",
        tone: "green",
    },
];

// Animation variants
const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

const itemVariants = {
    hidden: {
        opacity: 0,
        y: 22,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.55,
            ease: "easeOut",
        },
    },
};

// Interactive 3D Optical Glass Surface with Cursor Spotlight & Specular Tilt
function Interactive3DCard({
    children,
    className = "",
    maxTilt = 7,
    variants,
    onClick,
    role,
    tabIndex,
    onKeyDown,
    ariaLabel,
}) {
    const cardRef = useRef(null);

    const handleMouseMove = (e) => {
        const card = cardRef.current;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;

        const rx = ((relY - 0.5) * -maxTilt * 2).toFixed(2);
        const ry = ((relX - 0.5) * maxTilt * 2).toFixed(2);

        card.style.setProperty("--rx", `${rx}deg`);
        card.style.setProperty("--ry", `${ry}deg`);
        card.style.setProperty("--mx", `${(relX * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(relY * 100).toFixed(1)}%`);
    };

    const handleMouseLeave = () => {
        const card = cardRef.current;
        if (!card) return;

        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
    };

    return (
        <motion.article
            ref={cardRef}
            className={`tilt-3d-surface ${className}`}
            variants={variants}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
            role={role}
            tabIndex={tabIndex}
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
        >
            <div className="tilt-3d-spotlight" aria-hidden="true" />
            {children}
        </motion.article>
    );
}

function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const heroVisualRef = useRef(null);

    const [metrics, setMetrics] = useState(() => computeDashboardMetrics());
    const [avatarError, setAvatarError] = useState(false);
    const [corePulseBoost, setCorePulseBoost] = useState(false);

    useEffect(() => {
        setAvatarError(false);
    }, [user?.photoURL]);

    const getUserInitials = () => {
        const displayName = user?.displayName || user?.email || "";
        if (!displayName) return null;

        return displayName
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join("");
    };

    // Interactive 3D parallax tracking for the Hero Bio-Sphere stage
    const handleHeroMouseMove = (e) => {
        const stage = heroVisualRef.current;
        if (!stage) return;

        const rect = stage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;

        stage.style.setProperty("--hrx", `${(-relY * 14).toFixed(2)}deg`);
        stage.style.setProperty("--hry", `${(relX * 14).toFixed(2)}deg`);
        stage.style.setProperty("--hmx", `${((relX + 0.5) * 100).toFixed(1)}%`);
        stage.style.setProperty("--hmy", `${((relY + 0.5) * 100).toFixed(1)}%`);
    };

    const handleHeroMouseLeave = () => {
        const stage = heroVisualRef.current;
        if (!stage) return;

        stage.style.setProperty("--hrx", "0deg");
        stage.style.setProperty("--hry", "0deg");
    };

    // Sync all dashboard statistics whenever appointments or AI activity update
    useEffect(() => {
        const syncMetrics = () => {
            setMetrics(computeDashboardMetrics());
        };

        syncMetrics();

        window.addEventListener("focus", syncMetrics);
        window.addEventListener("storage", syncMetrics);
        window.addEventListener("healthsphere:stats-updated", syncMetrics);

        return () => {
            window.removeEventListener("focus", syncMetrics);
            window.removeEventListener("storage", syncMetrics);
            window.removeEventListener("healthsphere:stats-updated", syncMetrics);
        };
    }, []);

    const dynamicStats = [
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
    ];

    const handleOpenModule = (mod) => {
        // Track module exploration without inflating prediction count.
        // Actual predictions/riskLevel should be recorded inside each tool
        // when the user finishes an AI check.
        recordAIActivity({
            module: mod.id,
            incrementPrediction: false,
        });
        navigate(mod.path);
    };

    return (
        <main className="dashboard-container">
            <div className="dashboard-background-glow dashboard-glow-one" />
            <div className="dashboard-background-glow dashboard-glow-two" />
            <div className="dashboard-grid-overlay" />

            {/* Top Navigation */}
            <motion.nav
                className="dashboard-navbar"
                initial={{ opacity: 0, y: -16 }}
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

                        <span className="brand-caption">
                            INTELLIGENT HEALTHCARE
                        </span>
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
                        onClick={() => navigate("/dashboard")}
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
                        onClick={() => navigate("/dashboard")}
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
                            ) : getUserInitials() ? (
                                <span className="profile-avatar-initials">
                                    {getUserInitials()}
                                </span>
                            ) : (
                                <UserRound size={18} />
                            )}
                        </span>

                        <span className="profile-button-text">
                            {user?.displayName?.split(" ")[0] || "My Profile"}
                        </span>

                        <ArrowUpRight
                            size={15}
                            className="profile-arrow"
                        />
                    </button>
                </div>
            </motion.nav>

            {/* Hero Section */}
            <motion.section
                className="dashboard-hero"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
            >
                <div className="hero-copy">
                    <div className="hero-eyebrow">
                        <Sparkles size={15} />
                        <span>YOUR PERSONAL AI HEALTH SPACE</span>
                    </div>

                    <h1 className="hero-statement">
                        The Future Of
                        <br />
                        <span className="hero-gradient-text">
                            a smarter perspective.
                        </span>
                    </h1>

                    <p className="hero-description">
                        Discover your health insights with intelligent tools
                        designed to explore symptoms, access medical
                        assistance, and connect with healthcare professionals.
                    </p>

                    <div className="hero-buttons">
                        <motion.button
                            type="button"
                            className="premium-button primary-button"
                            whileHover={{ y: -3, scale: 1.015 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => navigate("/symptoms")}
                        >
                            <span className="button-icon-wrap">
                                <Zap size={18} fill="currentColor" />
                            </span>

                            Start Health Analysis

                            <ArrowRight
                                size={18}
                                className="button-arrow"
                            />
                        </motion.button>

                        <motion.button
                            type="button"
                            className="premium-button secondary-button"
                            whileHover={{ y: -3 }}
                            whileTap={{ scale: 0.97 }}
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

                        <span>
                            Designed for smarter health exploration
                        </span>

                        <span className="trust-separator">•</span>

                        <span className="trust-highlight">
                            AI-powered tools
                        </span>
                    </div>
                </div>

                {/* Interactive 3D Volumetric AI Bio-Sphere Stage */}
                <div
                    ref={heroVisualRef}
                    className={`hero-visual hero-visual-3d ${corePulseBoost ? "is-boosted" : ""}`}
                    onMouseMove={handleHeroMouseMove}
                    onMouseLeave={handleHeroMouseLeave}
                    onClick={() => setCorePulseBoost((prev) => !prev)}
                    title="Move cursor to tilt in 3D • Click core to pulse scan"
                >
                    <div className="hero-visual-spotlight" aria-hidden="true" />

                    <div className="visual-top-label">
                        <span className="visual-live-dot" />
                        HEALTHSPHERE AI • 3D BIO-CORE
                    </div>

                    <div className="orbit-scene orbit-scene-3d">
                        {/* 3D Tilted Gyroscope Gimbal Rings */}
                        <div className="orbit orbit-outer gyro-ring-1" />
                        <div className="orbit orbit-middle gyro-ring-2" />
                        <div className="orbit orbit-inner gyro-ring-3" />

                        {/* Interactive Orbiting Telemetry Nodes */}
                        <button
                            type="button"
                            className="orbit-node orbit-node-one"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate("/symptoms");
                            }}
                            aria-label="Open Symptom Prediction"
                            title="Symptom Diagnostics"
                        >
                            <HeartPulse size={19} />
                        </button>

                        <button
                            type="button"
                            className="orbit-node orbit-node-two"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate("/xray-analysis");
                            }}
                            aria-label="Open X-Ray Analysis"
                            title="Neural Vision"
                        >
                            <Brain size={18} />
                        </button>

                        <button
                            type="button"
                            className="orbit-node orbit-node-three"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate("/chatbot");
                            }}
                            aria-label="Open AI Assistant"
                            title="Live Vitals AI"
                        >
                            <Activity size={18} />
                        </button>

                        <div className="core-glow" />

                        {/* Shaded Volumetric 3D Sphere */}
                        <div className="core-circle volumetric-sphere">
                            <div className="sphere-specular-glint" />
                            <div className="core-circle-inner">
                                <HeartPulse
                                    size={46}
                                    strokeWidth={1.75}
                                />
                            </div>
                        </div>
                    </div>

                    <div
                        className="visual-bottom-card"
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate("/symptoms");
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                e.stopPropagation();
                                navigate("/symptoms");
                            }
                        }}
                        role="button"
                        tabIndex={0}
                    >
                        <div className="visual-bottom-icon">
                            <Sparkles size={17} />
                        </div>

                        <div className="visual-bottom-copy">
                            <strong>
                                Intelligence meets wellness
                            </strong>

                            <span>
                                {corePulseBoost
                                    ? "Diagnostic scan boosted • Click node"
                                    : "Interactive 3D healthcare ecosystem"}
                            </span>
                        </div>

                        <ArrowUpRight
                            size={17}
                            className="visual-bottom-arrow"
                        />
                    </div>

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
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <div>
                    <span className="section-eyebrow">
                        YOUR OVERVIEW
                    </span>

                    <h2>
                        Health at a glance<span>.</span>
                    </h2>

                    <p>
                        Live metrics updated automatically from your workspace activity.
                    </p>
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
                initial="hidden"
                animate="visible"
            >
                {dynamicStats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Interactive3DCard
                            className={`dashboard-stat-card tone-${stat.tone}`}
                            key={stat.title}
                            variants={itemVariants}
                            maxTilt={6}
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
                                    <Icon
                                        size={21}
                                        strokeWidth={1.9}
                                    />
                                </div>

                                <span className="stat-mini-icon">
                                    <ArrowUpRight size={17} />
                                </span>
                            </div>

                            <p className="stat-title">
                                {stat.title}
                            </p>

                            <div className="stat-value">
                                {stat.value}
                            </div>

                            <p className="stat-detail">
                                {stat.detail}
                            </p>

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
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5 }}
                >
                    <div>
                        <span className="section-eyebrow">
                            EXPLORE THE PLATFORM
                        </span>

                        <h2>
                            Your AI health toolkit<span>.</span>
                        </h2>

                        <p>
                            Choose a module to get started with your health journey.
                        </p>
                    </div>

                    <div className="module-count">
                        <span>06</span>

                        <div>
                            <strong>Healthcare modules</strong>
                            <small>One connected platform</small>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="modules-grid"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.08 }}
                >
                    {modules.map((module, index) => {
                        const Icon = module.icon;

                        return (
                            <Interactive3DCard
                                className={`module-card module-${module.tone}`}
                                key={module.title}
                                variants={itemVariants}
                                maxTilt={6}
                                onClick={() => handleOpenModule(module)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" ||
                                        event.key === " "
                                    ) {
                                        event.preventDefault();
                                        handleOpenModule(module);
                                    }
                                }}
                                ariaLabel={`Open ${module.title}`}
                            >
                                <div className="module-card-top">
                                    <div className="module-icon">
                                        <Icon
                                            size={24}
                                            strokeWidth={1.8}
                                        />
                                    </div>

                                    <span className="module-index">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>

                                <span className="module-category">
                                    {module.category}
                                </span>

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
                    <span>
                        Intelligent tools for your healthcare journey.
                    </span>
                </p>

                <span className="footer-disclaimer">
                    AI insights are informational and are not a substitute
                    for professional medical advice.
                </span>
            </footer>
        </main>
    );
}

export default Dashboard;
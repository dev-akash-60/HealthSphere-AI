import { useEffect, useMemo, useRef, useState } from "react";
import GlowCursor from "../components/GlowCursor";
import {
    motion,
    AnimatePresence,
    useScroll,
    useTransform,
    useSpring
} from "framer-motion";
import {
    CalendarDays,
    Clock,
    MapPin,
    Video,
    Building2,
    UserRound,
    XCircle,
    CalendarCheck,
    CalendarX,
    Stethoscope,
    IndianRupee,
    ClipboardList
} from "lucide-react";
import "../styles/myAppointments.css";
import { doctors } from "../data/doctors";

const STORAGE_KEY = "healthsphere_appointments";

function formatDate(dateString) {
    if (!dateString) return "Date not available";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatTime(time) {
    if (!time) return "Time not available";

    const match = time
        .trim()
        .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

    if (!match) return time;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const modifier = match[3]?.toUpperCase();

    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    if (Number.isNaN(date.getTime())) {
        return "Time not available";
    }

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

function getEffectiveStatus(appointment) {
    if (appointment.status === "Cancelled") return "Cancelled";
    if (appointment.status === "Completed") return "Completed";

    if (!appointment.appointmentDate) {
        return appointment.status || "Upcoming";
    }

    const [year, month, day] = appointment.appointmentDate.split("-").map(Number);
    let hours = 23;
    let minutes = 59;

    if (appointment.appointmentTime) {
        const timeMatch = appointment.appointmentTime
            .trim()
            .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
        if (timeMatch) {
            hours = Number(timeMatch[1]);
            minutes = Number(timeMatch[2]);
            const modifier = timeMatch[3]?.toUpperCase();

            if (modifier === "PM" && hours < 12) hours += 12;
            if (modifier === "AM" && hours === 12) hours = 0;
        }
    }

    const appointmentDateTime = new Date(year, month - 1, day, hours, minutes, 0);

    if (!Number.isNaN(appointmentDateTime.getTime()) && appointmentDateTime < new Date()) {
        return "Completed";
    }

    return "Upcoming";
}

function getAppointments() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];

        const parsed = JSON.parse(stored);
        let hasChanges = false;

        const normalized = parsed.map((apt) => {
            const effectiveStatus = getEffectiveStatus(apt);
            if (apt.status !== effectiveStatus) {
                hasChanges = true;
                return { ...apt, status: effectiveStatus };
            }
            return apt;
        });

        if (hasChanges) {
            saveAppointments(normalized);
        }

        return normalized;
    } catch (error) {
        console.error("Unable to load appointments:", error);
        return [];
    }
}

function saveAppointments(appointments) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function AppointmentCard({ appointment, onCancel }) {
    const [imageError, setImageError] = useState(false);

    const isCancelled = appointment.status === "Cancelled";
    const isCompleted = appointment.status === "Completed";

    const statusClass = isCancelled
        ? "cancelled"
        : isCompleted
            ? "completed"
            : "upcoming";

    const matchedDoctor = useMemo(() => {
        if (!Array.isArray(doctors)) return null;
        return (
            doctors.find((doc) => doc.id === appointment.doctorId) ||
            doctors.find(
                (doc) =>
                    doc.name?.toLowerCase() ===
                    appointment.doctorName?.toLowerCase()
            ) ||
            null
        );
    }, [appointment.doctorId, appointment.doctorName]);

    const doctorImage = appointment.doctorImage || matchedDoctor?.image;

    return (
        <motion.article
            className="my-appointment-card"
            layout
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                type: "spring",
                stiffness: 260,
                damping: 26,
                mass: 0.9
            }}
        >
            <div className="my-appointment-card-top">
                <div className="my-appointment-doctor">
                    <div className="my-appointment-avatar">
                        {doctorImage && !imageError ? (
                            <img
                                className="doctor-image"
                                src={doctorImage}
                                alt={appointment.doctorName || "Doctor profile"}
                                loading="lazy"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <UserRound size={25} />
                        )}
                    </div>

                    <div>
                        <span className="appointment-card-label">
                            {appointment.specialization || "Medical Specialist"}
                        </span>

                        <h3>{appointment.doctorName}</h3>

                        <p>{appointment.qualification}</p>
                    </div>
                </div>

                <span className={`appointment-status ${statusClass}`}>
                    {appointment.status || "Upcoming"}
                </span>
            </div>

            <div className="my-appointment-details">
                <div className="appointment-detail-item">
                    <CalendarDays size={16} />
                    <div>
                        <span>Date</span>
                        <strong>{formatDate(appointment.appointmentDate)}</strong>
                    </div>
                </div>

                <div className="appointment-detail-item">
                    <Clock size={16} />
                    <div>
                        <span>Time</span>
                        <strong>{formatTime(appointment.appointmentTime)}</strong>
                    </div>
                </div>

                <div className="appointment-detail-item">
                    {appointment.consultationType === "Online" ? (
                        <Video size={16} />
                    ) : (
                        <Building2 size={16} />
                    )}

                    <div>
                        <span>Consultation</span>
                        <strong>{appointment.consultationType || "In-person"}</strong>
                    </div>
                </div>

                <div className="appointment-detail-item">
                    <IndianRupee size={16} />
                    <div>
                        <span>Consultation Fee</span>
                        <strong>₹{appointment.consultationFee ?? "N/A"}</strong>
                    </div>
                </div>
            </div>

            {appointment.hospital && (
                <div className="appointment-hospital">
                    <MapPin size={15} />
                    <span>{appointment.hospital}</span>
                    {appointment.location && (
                        <span className="appointment-location">
                            · {appointment.location}
                        </span>
                    )}
                </div>
            )}

            {appointment.reason && (
                <div className="appointment-reason">
                    <span>Reason for consultation</span>
                    <p>{appointment.reason}</p>
                </div>
            )}

            <div className="my-appointment-card-footer">
                <span className="appointment-id">
                    ID: {appointment.id}
                </span>

                {appointment.status === "Upcoming" && (
                    <button
                        type="button"
                        className="cancel-appointment-button"
                        onClick={() => onCancel(appointment.id)}
                    >
                        <XCircle size={15} />
                        Cancel Appointment
                    </button>
                )}

                {isCancelled && (
                    <span className="appointment-cancelled-label">
                        <CalendarX size={15} />
                        Booking cancelled
                    </span>
                )}

                {isCompleted && (
                    <span className="appointment-completed-label">
                        <CalendarCheck size={15} />
                        Consultation completed
                    </span>
                )}
            </div>
        </motion.article>
    );
}

function MyAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [activeFilter, setActiveFilter] = useState("All");
    const pageRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: pageRef,
        offset: ["start start", "end end"]
    });

    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 140,
        damping: 24,
        restDelta: 0.001
    });

    const heroIconY = useTransform(smoothProgress, [0, 0.4], [0, -24]);
    const heroIconRotate = useTransform(smoothProgress, [0, 0.4], [0, -6]);
    const heroContentY = useTransform(smoothProgress, [0, 0.4], [0, -10]);

    useEffect(() => {
        setAppointments(getAppointments());
    }, []);

    const filters = ["All", "Upcoming", "Completed", "Cancelled"];

    const filteredAppointments = useMemo(() => {
        if (activeFilter === "All") {
            return appointments;
        }

        return appointments.filter(
            (appointment) => appointment.status === activeFilter
        );
    }, [appointments, activeFilter]);

    const appointmentCounts = useMemo(
        () => ({
            all: appointments.length,
            upcoming: appointments.filter((item) => item.status === "Upcoming").length,
            completed: appointments.filter((item) => item.status === "Completed").length,
            cancelled: appointments.filter((item) => item.status === "Cancelled").length
        }),
        [appointments]
    );

    const handleCancelAppointment = (appointmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        const updatedAppointments = appointments.map((appointment) =>
            appointment.id === appointmentId
                ? { ...appointment, status: "Cancelled" }
                : appointment
        );

        setAppointments(updatedAppointments);
        saveAppointments(updatedAppointments);
    };

    return (
        <>
            {/* Subtle top scroll progress bar */}
            <motion.div
                className="ma-scroll-progress"
                style={{ scaleX: smoothProgress }}
            />
            {/*
            <GlowCursor
                color="#3b82f6"
                secondaryColor="#8b5cf6"
                intensity={1.25}
                trailWidth={2.5}
                linger={1.2}
                glow={1.2}
                hotspot={0.75}
                followSpeed={0.65}
                clickBurst
                quality="medium"
                theme="dark"
            >*/}
                <main className="my-appointments-page" ref={pageRef}>
                    {/* PAGE HEADER */}
                    <motion.section
                        className="my-appointments-hero"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <motion.div
                            className="my-appointments-hero-content"
                            style={{ y: heroContentY }}
                        >
                            <span className="my-appointments-eyebrow">
                                HEALTHSPHERE AI · APPOINTMENT CENTER
                            </span>

                            <h1>
                                My <span>Appointments</span>
                            </h1>

                            <p>
                                Manage your consultations, review booking details,
                                and keep track of your appointments in one place.
                            </p>
                        </motion.div>

                        <motion.div
                            className="my-appointments-hero-icon"
                            style={{ y: heroIconY, rotate: heroIconRotate }}
                        >
                            <CalendarCheck size={65} strokeWidth={1.2} />
                        </motion.div>
                    </motion.section>

                    {/* APPOINTMENT STATISTICS */}
                    <motion.section
                        className="appointment-summary-grid"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={{
                            hidden: {},
                            visible: {
                                transition: { staggerChildren: 0.08 }
                            }
                        }}
                    >
                        {[
                            {
                                label: "Total Appointments",
                                value: appointmentCounts.all,
                                iconClass: "cyan",
                                Icon: ClipboardList
                            },
                            {
                                label: "Upcoming",
                                value: appointmentCounts.upcoming,
                                iconClass: "teal",
                                Icon: CalendarDays
                            },
                            {
                                label: "Completed",
                                value: appointmentCounts.completed,
                                iconClass: "green",
                                Icon: CalendarCheck
                            },
                            {
                                label: "Cancelled",
                                value: appointmentCounts.cancelled,
                                iconClass: "red",
                                Icon: CalendarX
                            }
                        ].map(({ label, value, iconClass, Icon }) => (
                            <motion.div
                                key={label}
                                className="appointment-summary-card"
                                variants={{
                                    hidden: { opacity: 0, y: 20, scale: 0.97 },
                                    visible: {
                                        opacity: 1,
                                        y: 0,
                                        scale: 1,
                                        transition: {
                                            type: "spring",
                                            stiffness: 280,
                                            damping: 24
                                        }
                                    }
                                }}
                            >
                                <div className={`appointment-summary-icon ${iconClass}`}>
                                    <Icon size={21} />
                                </div>
                                <div>
                                    <span>{label}</span>
                                    <h2>{value}</h2>
                                </div>
                            </motion.div>
                        ))}
                    </motion.section>

                    {/* FILTERS & LIST */}
                    <section className="my-appointments-content">
                        <div className="my-appointments-toolbar">
                            <div>
                                <h2>Appointment History</h2>
                                <p>View and manage your consultation bookings.</p>
                            </div>

                            <div className="appointment-filter-tabs">
                                {filters.map((filter) => (
                                    <button
                                        key={filter}
                                        type="button"
                                        className={
                                            activeFilter === filter ? "active" : ""
                                        }
                                        onClick={() => setActiveFilter(filter)}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* APPOINTMENT LIST */}
                        {filteredAppointments.length > 0 ? (
                            <div className="my-appointments-list">
                                <AnimatePresence mode="popLayout">
                                    {filteredAppointments.map((appointment) => (
                                        <AppointmentCard
                                            key={appointment.id}
                                            appointment={appointment}
                                            onCancel={handleCancelAppointment}
                                        />
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <motion.div
                                className="appointments-empty-state"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <div className="appointments-empty-icon">
                                    <Stethoscope size={35} />
                                </div>

                                <h3>
                                    {activeFilter === "All"
                                        ? "No Appointments Yet"
                                        : `No ${activeFilter} Appointments`}
                                </h3>

                                <p>
                                    {activeFilter === "All"
                                        ? "Your booked consultations will appear here. Find a doctor and schedule your first appointment."
                                        : "There are currently no appointments in this category."}
                                </p>
                            </motion.div>
                        )}
                    </section>

                    {/* FOOTER NOTICE */}
                    <div className="my-appointments-demo-notice">
                        <CalendarCheck size={17} />
                        <p>Powered by HealthSphere AI</p>
                    </div>
                </main>
            {/*</GlowCursor>*/}
        </>
    );
}

export default MyAppointments;
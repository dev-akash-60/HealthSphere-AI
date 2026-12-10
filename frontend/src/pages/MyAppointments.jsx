import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes || 0), 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

function getAppointments() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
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

    // Match the specific doctor from the doctors array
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
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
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

    const appointmentCounts = useMemo(() => ({
        all: appointments.length,
        upcoming: appointments.filter(
            (item) => item.status === "Upcoming"
        ).length,
        completed: appointments.filter(
            (item) => item.status === "Completed"
        ).length,
        cancelled: appointments.filter(
            (item) => item.status === "Cancelled"
        ).length
    }), [appointments]);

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
        <main className="my-appointments-page">

            {/* PAGE HEADER */}

            <motion.section
                className="my-appointments-hero"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="my-appointments-hero-content">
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
                </div>

                <div className="my-appointments-hero-icon">
                    <CalendarCheck size={65} strokeWidth={1.2} />
                </div>
            </motion.section>

            {/* APPOINTMENT STATISTICS */}

            <section className="appointment-summary-grid">

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon cyan">
                        <ClipboardList size={21} />
                    </div>

                    <div>
                        <span>Total Appointments</span>
                        <h2>{appointmentCounts.all}</h2>
                    </div>
                </div>

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon teal">
                        <CalendarDays size={21} />
                    </div>

                    <div>
                        <span>Upcoming</span>
                        <h2>{appointmentCounts.upcoming}</h2>
                    </div>
                </div>

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon green">
                        <CalendarCheck size={21} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <h2>{appointmentCounts.completed}</h2>
                    </div>
                </div>

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon red">
                        <CalendarX size={21} />
                    </div>

                    <div>
                        <span>Cancelled</span>
                        <h2>{appointmentCounts.cancelled}</h2>
                    </div>
                </div>

            </section>

            {/* FILTERS */}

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

            {/* DEMO NOTICE */}

            <div className="my-appointments-demo-notice">
                <CalendarCheck size={17} />

                <p>
                    <strong>Demo appointment system:</strong> Bookings are
                    stored locally in this browser. They are not sent to
                    hospitals or doctors, and no real appointment is confirmed.
                </p>
            </div>

        </main>
    );
}

export default MyAppointments;
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    UserRound,
    Video,
    MapPin,
    FileText,
    IndianRupee,
    CheckCircle2,
    ArrowRight,
} from "lucide-react";

import TimeSlotPicker from "./TimeSlotPicker";

function AppointmentModal({
    doctor,
    onClose,
    onConfirmBooking,
    anchorRect,
}) {
    const [consultationType, setConsultationType] = useState("In-person");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    const isMobile =
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 768px)").matches;

    // Reset form state whenever a new doctor is opened
    useEffect(() => {
        if (doctor) {
            setConsultationType(doctor.consultationType?.[0] || "In-person");
            setSelectedDate("");
            setSelectedTime("");
            setReason("");
            setError("");
        }
    }, [doctor]);

    // Keep the button-origin zoom on desktop; use a fast, lightweight slide on mobile
    const initialOffset = useMemo(() => {
        if (isMobile || !anchorRect || typeof window === "undefined") {
            return { x: 0, y: 24, scale: 0.98 };
        }

        const rect =
            typeof anchorRect.getBoundingClientRect === "function"
                ? anchorRect.getBoundingClientRect()
                : anchorRect;

        const buttonCenterX =
            typeof rect.left === "number"
                ? rect.left + (rect.width || 0) / 2
                : typeof rect.x === "number"
                    ? rect.x
                    : window.innerWidth / 2;

        const buttonCenterY =
            typeof rect.top === "number"
                ? rect.top + (rect.height || 0) / 2
                : typeof rect.y === "number"
                    ? rect.y
                    : window.innerHeight / 2;

        return {
            x: buttonCenterX - window.innerWidth / 2,
            y: buttonCenterY - window.innerHeight / 2,
            scale: 0.14,
        };
    }, [anchorRect, isMobile]);

    // Prevent background scrolling while the modal is open
    useEffect(() => {
        if (!doctor) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [doctor]);

    // Close modal with Escape key
    useEffect(() => {
        if (!doctor) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [doctor, onClose]);

    const handleBooking = () => {
        setError("");

        if (!selectedDate) {
            setError("Please select an appointment date.");
            return;
        }

        if (!selectedTime) {
            setError("Please select an available time slot.");
            return;
        }

        if (!consultationType) {
            setError("Please select a consultation type.");
            return;
        }

        const appointment = {
            id: `APT-${Date.now()}`,
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialization: doctor.specialization,
            qualification: doctor.qualification,
            hospital: doctor.hospital,
            location: doctor.location,
            consultationFee: doctor.consultationFee,
            consultationType,
            appointmentDate: selectedDate,
            appointmentTime: selectedTime,
            reason: reason.trim(),
            status: "Upcoming",
            bookedAt: new Date().toISOString(),
        };

        onConfirmBooking(appointment);
    };

    if (typeof document === "undefined") return null;

    return createPortal(
        <AnimatePresence>
            {doctor && (
                <motion.div
                    className="appointment-modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                >
                    <motion.div
                        className="appointment-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="appointment-modal-title"
                        style={{
                            margin: "auto",
                            willChange: "transform, opacity",
                        }}
                        initial={{
                            opacity: 0,
                            x: initialOffset.x,
                            y: initialOffset.y,
                            scale: initialOffset.scale,
                        }}
                        animate={{
                            opacity: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            x: initialOffset.x,
                            y: initialOffset.y,
                            scale: initialOffset.scale,
                        }}
                        transition={
                            isMobile
                                ? { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                                : {
                                    type: "spring",
                                    stiffness: 340,
                                    damping: 30,
                                    mass: 0.85,
                                }
                        }
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="appointment-modal-header">
                            <div>
                                <span className="appointment-modal-eyebrow">
                                    HEALTHSPHERE AI
                                </span>

                                <h2 id="appointment-modal-title">
                                    Book Appointment
                                </h2>

                                <p>
                                    Schedule your consultation with a doctor.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                className="appointment-modal-close"
                                aria-label="Close appointment form"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {/* Doctor Summary */}
                        <div className="appointment-doctor-summary">
                            <div className="appointment-doctor-avatar">
                                {doctor.image ? (
                                    <img
                                        src={doctor.image}
                                        alt={doctor.name}
                                    />
                                ) : (
                                    <UserRound size={25} />
                                )}
                            </div>

                            <div className="appointment-doctor-info">
                                <span>{doctor.specialization}</span>
                                <h3>{doctor.name}</h3>
                                <p>{doctor.qualification}</p>

                                <small>
                                    <MapPin size={13} />
                                    {doctor.hospital}, {doctor.location}
                                </small>
                            </div>

                            <div className="appointment-doctor-fee">
                                <small>Consultation Fee</small>
                                <strong>₹{doctor.consultationFee}</strong>
                            </div>
                        </div>

                        {/* Consultation Type */}
                        <div className="appointment-form-section">
                            <div className="appointment-section-title">
                                <Video size={18} />
                                <h3>Consultation Type</h3>
                            </div>

                            <div className="consultation-choice-grid">
                                {doctor.consultationType.map((type) => (
                                    <button
                                        type="button"
                                        key={type}
                                        className={`consultation-choice ${consultationType === type ? "active" : ""
                                            }`}
                                        onClick={() => setConsultationType(type)}
                                    >
                                        {type === "Online" ? (
                                            <Video size={19} />
                                        ) : (
                                            <MapPin size={19} />
                                        )}

                                        <span>{type}</span>

                                        {consultationType === type && (
                                            <CheckCircle2 size={16} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Date and Time Picker */}
                        <div className="appointment-form-section">
                            <TimeSlotPicker
                                doctor={doctor}
                                selectedDate={selectedDate}
                                selectedTime={selectedTime}
                                onDateChange={(date) => {
                                    setSelectedDate(date);
                                    setError("");
                                }}
                                onTimeChange={(time) => {
                                    setSelectedTime(time);
                                    setError("");
                                }}
                            />
                        </div>

                        {/* Appointment Reason */}
                        <div className="appointment-form-section">
                            <div className="appointment-section-title">
                                <FileText size={18} />
                                <h3>Reason for Consultation</h3>
                            </div>

                            <textarea
                                className="appointment-reason-input"
                                placeholder="Briefly describe the reason for your visit (optional)..."
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                rows={4}
                                maxLength={500}
                            />

                            <div className="appointment-character-count">
                                {reason.length}/500 characters
                            </div>
                        </div>

                        {/* Booking Summary */}
                        <div className="appointment-booking-summary">
                            <div>
                                <span>Consultation Fee</span>
                                <strong>
                                    <IndianRupee size={15} />
                                    {doctor.consultationFee}
                                </strong>
                            </div>

                            <div>
                                <span>Consultation</span>
                                <strong>{consultationType}</strong>
                            </div>

                            <div>
                                <span>Appointment Date</span>
                                <strong>{selectedDate || "Not selected"}</strong>
                            </div>

                            <div>
                                <span>Time Slot</span>
                                <strong>{selectedTime || "Not selected"}</strong>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <motion.div
                                className="appointment-error-message"
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Footer */}
                        <div className="appointment-modal-footer">
                            <button
                                type="button"
                                className="appointment-cancel-button"
                                onClick={onClose}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="appointment-confirm-button"
                                onClick={handleBooking}
                            >
                                Confirm Booking
                                <ArrowRight size={17} />
                            </button>
                        </div>

                        <p className="appointment-demo-disclaimer">
                            Demo booking only. No real appointment is reserved,
                            no payment is processed, and the displayed doctor
                            information has not been verified.
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}

export default AppointmentModal;
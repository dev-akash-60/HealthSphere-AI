
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    ArrowLeft,
    Award,
    BriefcaseMedical,
    MapPin,
    Star,
    Languages,
    CalendarDays,
    Clock,
    Video,
    IndianRupee,
    GraduationCap,
    CheckCircle2,
} from "lucide-react";

function DoctorProfile({
    doctor,
    onClose,
    onBookAppointment,
}) {
    if (!doctor) return null;

    const getInitials = (name) => {
        return name
            .replace("Dr. ", "")
            .split(" ")
            .map((word) => word[0])
            .slice(0, 2)
            .join("");
    };

    return (
        <AnimatePresence>
            <motion.div
                className="doctor-profile-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            >
                <motion.div
                    className="doctor-profile-modal"
                    initial={{ opacity: 0, y: 35, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 25, scale: 0.97 }}
                    transition={{ duration: 0.3 }}
                    onClick={(e) => e.stopPropagation()}
                >

                    {/* Header */}
                    <div className="doctor-profile-header">
                        <div>
                            <span className="doctor-profile-eyebrow">
                                DOCTOR INFORMATION
                            </span>

                            <h2>Doctor Profile</h2>
                        </div>

                        <button
                            type="button"
                            className="doctor-profile-close"
                            onClick={onClose}
                            aria-label="Close doctor profile"
                        >
                            <X size={21} />
                        </button>
                    </div>

                    {/* Profile Overview */}
                    <div className="doctor-profile-overview">

                        <div className="doctor-profile-avatar">
                            {doctor.image ? (
                                <img
                                    src={doctor.image}
                                    alt={doctor.name}
                                />
                            ) : (
                                <span>{getInitials(doctor.name)}</span>
                            )}
                        </div>

                        <div className="doctor-profile-main-info">

                            <span className="doctor-profile-specialization">
                                {doctor.specialization}
                            </span>

                            <h3>{doctor.name}</h3>

                            <p>{doctor.qualification}</p>

                            <div className="doctor-profile-rating">
                                <Star
                                    size={16}
                                    fill="currentColor"
                                />

                                <strong>{doctor.rating}</strong>

                                <span>
                                    ({doctor.totalReviews} sample reviews)
                                </span>
                            </div>

                            <span className="doctor-demo-label">
                                <CheckCircle2 size={13} />
                                Demonstration Profile
                            </span>

                        </div>
                    </div>

                    {/* Profile Statistics */}
                    <div className="doctor-profile-stats">

                        <div className="profile-stat-item">
                            <Award size={20} />

                            <div>
                                <strong>{doctor.experience} Years</strong>
                                <span>Experience</span>
                            </div>
                        </div>

                        <div className="profile-stat-item">
                            <IndianRupee size={20} />

                            <div>
                                <strong>₹{doctor.consultationFee}</strong>
                                <span>Consultation Fee</span>
                            </div>
                        </div>

                        <div className="profile-stat-item">
                            <Star size={20} />

                            <div>
                                <strong>{doctor.rating}/5</strong>
                                <span>Sample Rating</span>
                            </div>
                        </div>

                    </div>

                    {/* About */}
                    <div className="doctor-profile-section">
                        <h4>
                            <BriefcaseMedical size={18} />
                            About Doctor
                        </h4>

                        <p>{doctor.description}</p>
                    </div>

                    {/* Professional Details */}
                    <div className="doctor-profile-section">
                        <h4>
                            <GraduationCap size={19} />
                            Professional Details
                        </h4>

                        <div className="profile-detail-row">
                            <span>Qualification</span>
                            <strong>{doctor.qualification}</strong>
                        </div>

                        <div className="profile-detail-row">
                            <span>Specialization</span>
                            <strong>{doctor.specialization}</strong>
                        </div>

                        <div className="profile-detail-row">
                            <span>Experience</span>
                            <strong>{doctor.experience} Years</strong>
                        </div>
                    </div>

                    {/* Hospital Information */}
                    <div className="doctor-profile-section">
                        <h4>
                            <MapPin size={18} />
                            Hospital & Location
                        </h4>

                        <div className="profile-location-card">
                            <div className="profile-location-icon">
                                <MapPin size={20} />
                            </div>

                            <div>
                                <strong>{doctor.hospital}</strong>
                                <span>{doctor.location}</span>
                            </div>
                        </div>
                    </div>

                    {/* Languages */}
                    <div className="doctor-profile-section">
                        <h4>
                            <Languages size={18} />
                            Languages Spoken
                        </h4>

                        <div className="doctor-profile-tags">
                            {doctor.languages.map((language) => (
                                <span key={language}>
                                    {language}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Consultation Types */}
                    <div className="doctor-profile-section">
                        <h4>
                            <Video size={18} />
                            Consultation Options
                        </h4>

                        <div className="doctor-profile-tags">
                            {doctor.consultationType.map((type) => (
                                <span key={type}>
                                    {type === "Online" ? (
                                        <Video size={14} />
                                    ) : (
                                        <MapPin size={14} />
                                    )}

                                    {type}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Availability */}
                    <div className="doctor-profile-section">
                        <h4>
                            <CalendarDays size={18} />
                            Weekly Availability
                        </h4>

                        <div className="doctor-profile-tags">
                            {doctor.availability.map((day) => (
                                <span key={day}>
                                    {day}
                                </span>
                            ))}
                        </div>

                        <div className="profile-time-slots">
                            <Clock size={16} />

                            <div>
                                <strong>Available Time Slots</strong>

                                <p>
                                    {doctor.timeSlots.join("  •  ")}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="doctor-profile-footer">

                        <button
                            type="button"
                            className="doctor-profile-back"
                            onClick={onClose}
                        >
                            <ArrowLeft size={16} />
                            Back to Doctors
                        </button>

                        <button
                            type="button"
                            className="doctor-profile-book-click"
                            onClick={() => onBookAppointment(doctor)}
                        >
                            Book Appointment
                        </button>

                    </div>

                    <p className="doctor-profile-disclaimer">
                        This is a demonstration profile. Doctor credentials,
                        hospital affiliations, ratings and availability have
                        not been independently verified.
                    </p>

                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

export default DoctorProfile;

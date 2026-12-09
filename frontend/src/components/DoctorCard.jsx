import { motion } from "framer-motion";
import {
    ArrowUpRight,
    Award,
    CalendarDays,
    CheckCircle2,
    Clock,
    MapPin,
    Star,
    Video,
} from "lucide-react";

function DoctorCard({ doctor, onViewProfile, onBookAppointment }) {
    return (
        <motion.article
            className="doctor-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -7 }}
            transition={{ duration: 0.35 }}
        >
            {/* Card Header */}
            <div className="doctor-card-header">

                <div className="doctor-image-wrapper">
                    {doctor.image ? (
                        <img
                            src={doctor.image}
                            alt={doctor.name}
                            className="doctor-profile-image"
                            loading="lazy"
                        />
                    ) : (
                        <div className="doctor-image-placeholder">
                            {doctor.name
                                .split(" ")
                                .filter((part) => part !== "Dr.")
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")}
                        </div>
                    )}

                    {doctor.verified && (
                        <span
                            className="doctor-verified-badge"
                            title="Sample verification status"
                        >
                            <CheckCircle2 size={15} />
                        </span>
                    )}
                </div>

                <div className="doctor-rating">
                    <Star size={14} fill="currentColor" />
                    <span>{doctor.rating}</span>
                    <small>({doctor.totalReviews})</small>
                </div>

            </div>

            {/* Doctor Information */}
            <div className="doctor-card-content">

                <div className="doctor-specialization">
                    {doctor.specialization}
                </div>

                <h3 className="doctor-name">
                    {doctor.name}
                </h3>

                <p className="doctor-qualification">
                    {doctor.qualification}
                </p>

                {/* Experience */}
                <div className="doctor-experience">
                    <Award size={16} />
                    <span>
                        {doctor.experience} Years Experience
                    </span>
                </div>

                {/* Hospital */}
                <div className="doctor-location">
                    <MapPin size={15} />
                    <span>{doctor.hospital}</span>
                </div>

                <div className="doctor-location">
                    <MapPin size={15} />
                    <span>{doctor.location}</span>
                </div>

                {/* Consultation Type */}
                <div className="doctor-consultation-types">
                    {doctor.consultationType.map((type) => (
                        <span
                            className="consultation-type-tag"
                            key={type}
                        >
                            {type === "Online" ? (
                                <Video size={13} />
                            ) : (
                                <CalendarDays size={13} />
                            )}

                            {type}
                        </span>
                    ))}
                </div>

                {/* Availability */}
                <div className="doctor-availability">
                    <Clock size={15} />

                    <span>
                        {doctor.availability.slice(0, 3).join(", ")}
                    </span>
                </div>

                {/* Consultation Fee */}
                <div className="doctor-card-divider" />

                <div className="doctor-card-bottom">

                    <div className="doctor-fee">
                        <small>Consultation Fee</small>

                        <strong>
                            ₹{doctor.consultationFee}
                        </strong>
                    </div>

                    <div className="doctor-card-actions">

                        <button
                            className="doctor-view-button"
                            onClick={() => onViewProfile(doctor)}
                        >
                            View
                            <ArrowUpRight size={15} />
                        </button>

                        <button
                            type="doctor-book-button"
                            className="doctor-book-button"
                            onClick={(event) =>
                                onBookAppointment(doctor, event.currentTarget)
                            }
                        >
                            Book Appointment
                        </button>

                    </div>

                </div>

            </div>
        </motion.article>
    );
}

export default DoctorCard;
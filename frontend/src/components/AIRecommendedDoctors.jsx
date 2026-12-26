import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    BriefcaseMedical,
    UserRoundCheck,
    CheckCircle2,
    Star,
    BadgeCheck,
    Eye,
    CalendarCheck,
} from "lucide-react";
import "../styles/AIRecommendedDoctors.css";
import { doctors } from "../data/doctors";
import DoctorProfile from "./DoctorProfile";
import AppointmentModal from "./AppointmentModal";

const APPOINTMENTS_STORAGE_KEY = "healthsphere_appointments";

// Disease-to-specialization mapping
const diseaseSpecialtyMap = {
    "acne": ["Dermatologist"],
    "fungal infection": ["Dermatologist"],
    "psoriasis": ["Dermatologist"],
    "impetigo": ["Dermatologist"],
    "chicken pox": ["Dermatologist"],
    "drug reaction": ["Dermatologist"],
    "allergy": ["Allergist", "Dermatologist"],

    "migraine": ["Neurologist"],
    "paralysis (brain hemorrhage)": ["Neurologist"],
    "vertigo": ["Neurologist"],

    "heart attack": ["Cardiologist"],
    "hypertension": ["Cardiologist"],

    "diabetes": ["Endocrinologist"],
    "hypothyroidism": ["Endocrinologist"],
    "hyperthyroidism": ["Endocrinologist"],
    "hypoglycemia": ["Endocrinologist"],

    "osteoarthritis": ["Orthopedist"],
    "arthritis": ["Orthopedist"],
    "cervical spondylosis": ["Orthopedist"],

    "bronchial asthma": ["Pulmonologist"],
    "pneumonia": ["Pulmonologist"],
    "tuberculosis": ["Pulmonologist"],

    "urinary tract infection": ["Urologist"],
    "uti": ["Urologist"],

    "gerd": ["Gastroenterologist"],
    "gastroenteritis": ["Gastroenterologist"],
    "peptic ulcer disease": ["Gastroenterologist"],
    "chronic cholestasis": ["Gastroenterologist"],
    "hepatitis a": ["Gastroenterologist"],
    "hepatitis b": ["Gastroenterologist"],
    "hepatitis c": ["Gastroenterologist"],
    "hepatitis d": ["Gastroenterologist"],
    "hepatitis e": ["Gastroenterologist"],
    "alcoholic hepatitis": ["Gastroenterologist"],
    "dimorphic hemorrhoids": ["General Surgeon"],

    "malaria": ["General Physician"],
    "dengue": ["General Physician"],
    "typhoid": ["General Physician"],
    "common cold": ["General Physician"],
    "jaundice": ["Gastroenterologist"],
    "aids": ["Infectious Disease Specialist"],
    "varicose veins": ["Vascular Surgeon"],

    // Bone and fracture conditions
    fracture: ["Orthopedic"],
    fractured: ["Orthopedic"],
    "bone fracture": ["Orthopedic"],
    "possible fracture detected": ["Orthopedic"],
    "no fracture detected": ["Orthopedic"],

    // Skin disease model classes (21 classes)
    "benign tumors": ["Dermatologist"],
    "tinea": ["Dermatologist"],
    "eczema": ["Dermatologist"],
    "actinic keratosis": ["Dermatologist"],
    "vascular tumors": ["Dermatologist"],
    "infestations bites": ["Dermatologist"],
    "rosacea": ["Dermatologist"],
    "seborrh keratoses": ["Dermatologist"],
    "moles": ["Dermatologist"],
    "vitiligo": ["Dermatologist"],
    "skincancer": ["Dermatologist"],
    "vasculitis": ["Dermatologist"],
    "lichen": ["Dermatologist"],
    "candidiasis": ["Dermatologist"],
    "drugeruption": ["Dermatologist"],
    "sun sunlight damage": ["Dermatologist"],
    "bullous": ["Dermatologist"],
    "warts": ["Dermatologist"],
    "lupus": ["Dermatologist"],
};

const normalize = (value) =>
    String(value || "")
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\s+/g, " ")
        .trim();

function AIRecommendedDoctors({
    condition,
    defaultSpecialty = null,
    onViewProfile,
    onBookAppointment,
}) {
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [anchorRect, setAnchorRect] = useState(null);
    const [profileDoctor, setProfileDoctor] = useState(null);
    const [profileOrigin, setProfileOrigin] = useState(null);
    const [bookingSuccess, setBookingSuccess] = useState("");

    const normalizedCondition = normalize(condition);
    const specialties =
        diseaseSpecialtyMap[normalizedCondition] ||
        (defaultSpecialty ? [defaultSpecialty] : []);

    const matchedDoctors = useMemo(() => {
        if (!specialties.length) return [];

        return doctors.filter((doctor) =>
            specialties.some(
                (specialty) =>
                    normalize(doctor.specialization) === normalize(specialty)
            )
        );
    }, [normalizedCondition, defaultSpecialty]);

    if (!condition || !specialties.length) return null;

    const handleViewProfileClick = (doctor, eventOrElement) => {
        if (onViewProfile) {
            onViewProfile(doctor, eventOrElement);
            return;
        }

        const el =
            eventOrElement?.currentTarget ||
            (typeof eventOrElement?.getBoundingClientRect === "function"
                ? eventOrElement
                : null);

        if (el) {
            const rect = el.getBoundingClientRect();
            setProfileOrigin({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
            });
        } else {
            setProfileOrigin(null);
        }

        setProfileDoctor(doctor);
    };

    const handleBookClick = (doctor, anchorElement) => {
        if (onBookAppointment) {
            onBookAppointment(doctor, anchorElement);
            return;
        }
        setProfileDoctor(null);
        setProfileOrigin(null);
        setAnchorRect(anchorElement?.getBoundingClientRect?.() || null);
        setSelectedDoctor(doctor);
    };

    const handleConfirmBooking = (appointment) => {
        try {
            const existing = JSON.parse(
                localStorage.getItem(APPOINTMENTS_STORAGE_KEY) || "[]"
            );
            localStorage.setItem(
                APPOINTMENTS_STORAGE_KEY,
                JSON.stringify([appointment, ...existing])
            );
        } catch (err) {
            console.error("Failed to save appointment:", err);
        }

        setSelectedDoctor(null);
        setAnchorRect(null);
        setBookingSuccess(
            `Appointment booked with ${appointment.doctorName} on ${appointment.appointmentDate} at ${appointment.appointmentTime}.`
        );

        setTimeout(() => setBookingSuccess(""), 5000);
    };

    return (
        <section className="ai-recommended-doctors">
            {/* Heading */}
            <div className="ai-doctors-heading">
                <div className="ai-doctors-heading-icon">
                    <Sparkles size={21} />
                </div>

                <div>
                    <span>PERSONALIZED MEDICAL REFERRAL</span>
                    <h2>
                        Recommended <strong>Specialists</strong>
                    </h2>
                    <p>
                        Based on your predicted condition, here are relevant
                        medical specialists.
                    </p>
                </div>
            </div>

            {/* Booking Confirmation Banner */}
            <AnimatePresence>
                {bookingSuccess && (
                    <motion.div
                        className="ai-booking-toast"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                    >
                        <CheckCircle2 size={18} color="#36d6c3" />
                        <span>{bookingSuccess}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Condition information */}
            <div className="ai-condition-info">
                <div>
                    <span>Predicted Condition</span>
                    <h3>{String(condition).replace(/_/g, " ")}</h3>
                </div>

                <div className="ai-condition-specialty">
                    <BriefcaseMedical size={16} />
                    {specialties.join(" / ")}
                </div>
            </div>

            {/* Doctor results */}
            <div className="ai-doctors-results-heading">
                <div>
                    <h3>Available Specialists</h3>
                    <p>{matchedDoctors.length} matching doctors found</p>
                </div>

                <span>
                    <UserRoundCheck size={15} />
                    Specialty matched
                </span>
            </div>

            {matchedDoctors.length > 0 ? (
                <div className="ai-doctors-grid">
                    {matchedDoctors.map((doctor) => (
                        <div key={doctor.id} className="ai-specialist-card">
                            <div className="ai-specialist-main">
                                {/* Avatar */}
                                <div className="ai-specialist-avatar">
                                    {doctor.image ? (
                                        <img
                                            src={doctor.image}
                                            alt={doctor.name}
                                        />
                                    ) : (
                                        <span>
                                            {doctor.name
                                                .replace(/^Dr\.\s*/i, "")
                                                .split(" ")
                                                .map((n) => n[0])
                                                .slice(0, 2)
                                                .join("")}
                                        </span>
                                    )}
                                </div>

                                {/* Doctor Info */}
                                <div className="ai-specialist-info">
                                    <span className="ai-specialist-specialty">
                                        {doctor.specialization}
                                    </span>
                                    <h4 className="ai-specialist-name">
                                        {doctor.name}
                                    </h4>
                                    <p className="ai-specialist-qualification">
                                        {doctor.qualification}
                                    </p>

                                    <div className="ai-specialist-rating">
                                        <Star
                                            size={15}
                                            fill="#fbbf24"
                                            color="#fbbf24"
                                        />
                                        <strong>{doctor.rating}</strong>
                                        <span>
                                            ({doctor.reviews} sample reviews)
                                        </span>
                                    </div>

                                    <div className="ai-specialist-badge">
                                        <BadgeCheck size={15} />
                                        <span>Demonstration Profile</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="ai-specialist-actions">
                                <button
                                    type="button"
                                    className="ai-btn-view"
                                    onClick={(e) =>
                                        handleViewProfileClick(doctor, e)
                                    }
                                >
                                    <Eye size={16} />
                                    <span>View</span>
                                </button>

                                <button
                                    type="button"
                                    className="ai-btn-book"
                                    onClick={(e) =>
                                        handleBookClick(doctor, e.currentTarget)
                                    }
                                >
                                    <CalendarCheck size={16} />
                                    <span>Book</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="ai-no-doctors">
                    <BriefcaseMedical size={30} />
                    <h3>No Matching Specialist Found</h3>
                    <p>
                        No doctor with the recommended specialization is
                        currently listed in your doctor database.
                    </p>
                </div>
            )}

            <p className="ai-doctors-disclaimer">
                These recommendations are based on the predicted condition and
                doctor specialization. AI predictions are not confirmed medical
                diagnoses.
            </p>

            {/* Existing DoctorProfile Modal */}
            <DoctorProfile
                doctor={profileDoctor}
                origin={profileOrigin}
                onClose={() => {
                    setProfileDoctor(null);
                    setProfileOrigin(null);
                }}
                onBookAppointment={handleBookClick}
            />

            {/* Existing AppointmentModal */}
            <AppointmentModal
                doctor={selectedDoctor}
                anchorRect={anchorRect}
                onClose={() => {
                    setSelectedDoctor(null);
                    setAnchorRect(null);
                }}
                onConfirmBooking={handleConfirmBooking}
            />
        </section>
    );
}

export default AIRecommendedDoctors;
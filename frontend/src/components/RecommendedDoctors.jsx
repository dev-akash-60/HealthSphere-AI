import { motion } from "framer-motion";
import {
    Sparkles,
    ArrowRight,
    SlidersHorizontal,
    Wallet,
    BriefcaseMedical,
    Video,
    CalendarDays,
    Star,
} from "lucide-react";

import { useState, useMemo } from "react";
import { doctors } from "../data/doctors";

function RecommendedDoctors({ onViewProfile, onBookAppointment }) {
    const [preferences, setPreferences] = useState({
        specialization: "All Specializations",
        consultationType: "All Types",
        maxFee: 2000,
        minExperience: 0,
    });

    const specializations = [
        "All Specializations",
        ...new Set(doctors.map((doctor) => doctor.specialization)),
    ];

    const recommendedDoctors = useMemo(() => {
        return doctors
            .map((doctor) => {
                let score = 0;

                if (
                    preferences.specialization !== "All Specializations" &&
                    doctor.specialization === preferences.specialization
                ) {
                    score += 50;
                }

                if (
                    preferences.consultationType !== "All Types" &&
                    doctor.consultationType.includes(
                        preferences.consultationType
                    )
                ) {
                    score += 25;
                }

                if (doctor.consultationFee <= preferences.maxFee) {
                    score += 15;
                }

                if (doctor.experience >= preferences.minExperience) {
                    score += 10;
                }

                return {
                    ...doctor,
                    recommendationScore: score,
                };
            })
            .filter((doctor) => {
                const specializationMatch =
                    preferences.specialization === "All Specializations" ||
                    doctor.specialization === preferences.specialization;

                const consultationMatch =
                    preferences.consultationType === "All Types" ||
                    doctor.consultationType.includes(
                        preferences.consultationType
                    );

                return (
                    specializationMatch &&
                    consultationMatch &&
                    doctor.consultationFee <= preferences.maxFee &&
                    doctor.experience >= preferences.minExperience
                );
            })
            .sort(
                (a, b) =>
                    b.recommendationScore - a.recommendationScore ||
                    b.experience - a.experience
            )
            .slice(0, 3);
    }, [preferences]);

    const updatePreference = (key, value) => {
        setPreferences((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const resetPreferences = () => {
        setPreferences({
            specialization: "All Specializations",
            consultationType: "All Types",
            maxFee: 2000,
            minExperience: 0,
        });
    };

    return (
        <section className="recommended-doctors-section">

            {/* Section Heading */}
            <div className="recommended-section-heading">
                <div className="recommended-heading-icon">
                    <Sparkles size={21} />
                </div>

                <div>
                    <span className="recommended-eyebrow">
                        PERSONALIZED DISCOVERY
                    </span>

                    <h2>
                        Recommended <span>Doctors</span>
                    </h2>

                    <p>
                        Discover specialists based on your consultation
                        preferences.
                    </p>
                </div>
            </div>

            {/* Recommendation Preferences */}
            <div className="recommendation-preferences">

                <div className="preferences-header">
                    <div>
                        <SlidersHorizontal size={17} />
                        <span>Your Preferences</span>
                    </div>

                    <button
                        type="button"
                        onClick={resetPreferences}
                    >
                        Reset
                    </button>
                </div>

                <div className="preferences-grid">

                    {/* Specialization */}
                    <div className="preference-field">
                        <label>
                            <BriefcaseMedical size={15} />
                            Specialization
                        </label>

                        <select
                            value={preferences.specialization}
                            onChange={(e) =>
                                updatePreference(
                                    "specialization",
                                    e.target.value
                                )
                            }
                        >
                            {specializations.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Consultation Type */}
                    <div className="preference-field">
                        <label>
                            <Video size={15} />
                            Consultation Type
                        </label>

                        <select
                            value={preferences.consultationType}
                            onChange={(e) =>
                                updatePreference(
                                    "consultationType",
                                    e.target.value
                                )
                            }
                        >
                            <option value="All Types">All Types</option>
                            <option value="Online">Online</option>
                            <option value="In-person">In-person</option>
                        </select>
                    </div>

                    {/* Maximum Fee */}
                    <div className="preference-field">
                        <label>
                            <Wallet size={15} />
                            Maximum Consultation Fee
                        </label>

                        <div className="preference-range-value">
                            ₹{preferences.maxFee}
                        </div>

                        <input
                            type="range"
                            min="300"
                            max="2000"
                            step="100"
                            value={preferences.maxFee}
                            onChange={(e) =>
                                updatePreference(
                                    "maxFee",
                                    Number(e.target.value)
                                )
                            }
                        />
                    </div>

                    {/* Experience */}
                    <div className="preference-field">
                        <label>
                            <CalendarDays size={15} />
                            Minimum Experience
                        </label>

                        <select
                            value={preferences.minExperience}
                            onChange={(e) =>
                                updatePreference(
                                    "minExperience",
                                    Number(e.target.value)
                                )
                            }
                        >
                            <option value={0}>Any Experience</option>
                            <option value={5}>5+ Years</option>
                            <option value={10}>10+ Years</option>
                            <option value={15}>15+ Years</option>
                        </select>
                    </div>

                </div>
            </div>

            {/* Recommendation Results */}
            <div className="recommendation-results-header">
                <div>
                    <h3>Top Matches</h3>
                    <p>
                        {recommendedDoctors.length} matching doctors found
                    </p>
                </div>

                <span className="recommendation-result-badge">
                    <Sparkles size={14} />
                    Preference-based
                </span>
            </div>

            {recommendedDoctors.length > 0 ? (
                <div className="recommended-doctors-grid">

                    {recommendedDoctors.map((doctor, index) => (
                        <motion.article
                            key={doctor.id}
                            className="recommended-doctor-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.4,
                                delay: index * 0.1,
                            }}
                        >
                            <div className="recommended-doctor-top">

                                <div className="recommended-doctor-image">
                                    {doctor.image ? (
                                        <img
                                            src={doctor.image}
                                            alt={doctor.name}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <span>
                                            {doctor.name
                                                .replace("Dr. ", "")
                                                .split(" ")
                                                .map((word) => word[0])
                                                .slice(0, 2)
                                                .join("")}
                                        </span>
                                    )}
                                </div>

                                <span className="match-label">
                                    <Sparkles size={12} />
                                    Match #{index + 1}
                                </span>

                            </div>

                            <div className="recommended-doctor-info">

                                <span className="recommended-specialization">
                                    {doctor.specialization}
                                </span>

                                <h4>{doctor.name}</h4>

                                <p>{doctor.qualification}</p>

                                <div className="recommended-doctor-meta">
                                    <span>
                                        <BriefcaseMedical size={14} />
                                        {doctor.experience} Years
                                    </span>

                                    <span>
                                        <Star
                                            size={14}
                                            fill="currentColor"
                                        />
                                        {doctor.rating}
                                    </span>
                                </div>

                                <div className="recommended-doctor-fee">
                                    <span>Consultation Fee</span>
                                    <strong>
                                        ₹{doctor.consultationFee}
                                    </strong>
                                </div>

                                <div className="recommended-card-actions">

                                    <button
                                        type="button"
                                        className="recommended-view-button"
                                        onClick={() =>
                                            onViewProfile(doctor)
                                        }
                                    >
                                        View Profile
                                        <ArrowRight size={15} />
                                    </button>

                                    <button
                                        type="button"
                                        className="recommended-book-button"
                                        onClick={() =>
                                            onBookAppointment(doctor)
                                        }
                                    >
                                        Book
                                    </button>

                                </div>

                            </div>
                        </motion.article>
                    ))}

                </div>
            ) : (
                <div className="no-recommendations">
                    <SlidersHorizontal size={30} />

                    <h3>No matching doctors found</h3>

                    <p>
                        Try adjusting your preferences to discover more
                        doctors.
                    </p>

                    <button
                        type="button"
                        onClick={resetPreferences}
                    >
                        Reset Preferences
                    </button>
                </div>
            )}

            <p className="recommendation-disclaimer">
                Recommendations are based on your selected preferences,
                not medical diagnosis or clinical suitability.
                All doctor profiles and ratings are demonstration data.
            </p>

        </section>
    );
}

export default RecommendedDoctors;
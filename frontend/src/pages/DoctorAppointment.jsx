
import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    CalendarDays,
    Stethoscope,
    Users,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

import { doctors } from "../data/doctors";

import DoctorCard from "../components/DoctorCard";
import DoctorFilters from "../components/DoctorFilters";
import RecommendedDoctors from "../components/RecommendedDoctors";
import DoctorProfile from "../components/DoctorProfile";
import AppointmentModal from "../components/AppointmentModal";

import "../styles/doctorAppointment.css";
import "../styles/doctorComponents.css";
import "../styles/appointmentBooking.css";

const STORAGE_KEY = "healthsphere_appointments";

const initialFilters = {
    search: "",
    specialization: "All Specializations",
    consultationType: "All Types",
    maxFee: 2000,
};

function DoctorAppointment() {
    const [filters, setFilters] = useState(initialFilters);
    const [bookingAnchor, setBookingAnchor] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [showProfile, setShowProfile] = useState(false);
    const [showBooking, setShowBooking] = useState(false);

    const [appointments, setAppointments] = useState([]);

    // Load appointments from browser storage
    useEffect(() => {
        try {
            const storedAppointments = localStorage.getItem(STORAGE_KEY);

            if (storedAppointments) {
                const parsedAppointments = JSON.parse(storedAppointments);

                if (Array.isArray(parsedAppointments)) {
                    setAppointments(parsedAppointments);
                }
            }
        } catch (error) {
            console.error("Unable to load appointments:", error);
            setAppointments([]);
        }
    }, []);

    // Filter doctor directory
    const filteredDoctors = useMemo(() => {
        return doctors.filter((doctor) => {
            const searchValue = filters.search.toLowerCase().trim();

            const matchesSearch =
                doctor.name.toLowerCase().includes(searchValue) ||
                doctor.specialization.toLowerCase().includes(searchValue) ||
                doctor.hospital.toLowerCase().includes(searchValue);

            const matchesSpecialization =
                filters.specialization === "All Specializations" ||
                doctor.specialization === filters.specialization;

            const matchesConsultation =
                filters.consultationType === "All Types" ||
                doctor.consultationType.includes(filters.consultationType);

            const matchesFee =
                doctor.consultationFee <= filters.maxFee;

            return (
                matchesSearch &&
                matchesSpecialization &&
                matchesConsultation &&
                matchesFee
            );
        });
    }, [filters]);

    // Update filters
    const handleFilterChange = (name, value) => {
        setFilters((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Clear filters
    const handleClearFilters = () => {
        setFilters(initialFilters);
    };

    // Open doctor profile
    const handleViewProfile = (doctor) => {
        setSelectedDoctor(doctor);
        setShowProfile(true);
        setShowBooking(false);
    };

    // Open booking modal
    const handleBookAppointment = (doctor, buttonElement) => {
        if (buttonElement) {
            const rect = buttonElement.getBoundingClientRect();

            setBookingAnchor({
                top: rect.top,
                bottom: rect.bottom,
                left: rect.left,
                right: rect.right,
                width: rect.width,
                height: rect.height,
            });
        } else {
            setBookingAnchor(null);
        }

        setSelectedDoctor(doctor);
        setShowProfile(false);
        setShowBooking(true);
    };

    // Save appointment
    const handleConfirmBooking = (appointment) => {
        try {
            const updatedAppointments = [
                appointment,
                ...appointments,
            ];

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedAppointments)
            );

            setAppointments(updatedAppointments);

            setShowBooking(false);
            setSelectedDoctor(null);

            window.alert(
                "Appointment saved successfully! Visit My Appointments to view your booking."
            );
        } catch (error) {
            console.error("Unable to save appointment:", error);

            window.alert(
                "Unable to save your appointment. Please try again."
            );
        }
    };

    // Close modals
    const handleCloseModal = () => {
        setShowProfile(false);
        setShowBooking(false);
        setSelectedDoctor(null);
    };

    const upcomingAppointments = appointments.filter(
        (appointment) => appointment.status === "Upcoming"
    ).length;

    return (
        <main className="doctor-appointment-page">

            {/* HERO SECTION */}

            <motion.section
                className="doctor-hero-section"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="doctor-hero-content">

                    <div className="doctor-hero-text">

                        <span className="doctor-hero-eyebrow">
                            HEALTHSPHERE AI · HEALTHCARE SERVICES
                        </span>

                        <h1>
                            Find the Right Doctor.
                            <span> Book with Confidence.</span>
                        </h1>

                        <p>
                            Explore medical specialists, compare consultation
                            options, and schedule appointments through one
                            intelligent healthcare platform.
                        </p>

                        <div className="doctor-hero-actions">
                            <button
                                type="button"
                                className="doctor-hero-primary-button"
                                onClick={() =>
                                    document.getElementById("doctor-directory")
                                        ?.scrollIntoView({ behavior: "smooth" })
                                }
                            >
                                Explore Doctors
                                <ArrowRight size={17} />
                            </button>
                        </div>

                    </div>

                    <div className="doctor-hero-visual">
                        <div className="doctor-hero-orbit">
                            <div className="doctor-hero-center">
                                <Stethoscope size={55} />
                            </div>
                        </div>
                    </div>

                </div>
            </motion.section>

            {/* STATISTICS */}

            <section className="doctor-statistics">

                <div className="doctor-stat-card">
                    <div className="doctor-stat-icon">
                        <Users size={21} />
                    </div>

                    <div>
                        <h3>{doctors.length}</h3>
                        <p>Demo Doctor Profiles</p>
                    </div>
                </div>

                <div className="doctor-stat-card">
                    <div className="doctor-stat-icon">
                        <Stethoscope size={21} />
                    </div>

                    <div>
                        <h3>
                            {new Set(
                                doctors.map((doctor) => doctor.specialization)
                            ).size}
                        </h3>
                        <p>Specializations</p>
                    </div>
                </div>

                <div className="doctor-stat-card">
                    <div className="doctor-stat-icon">
                        <CalendarDays size={21} />
                    </div>

                    <div>
                        <h3>
                            {String(upcomingAppointments).padStart(2, "0")}
                        </h3>
                        <p>Upcoming Appointments</p>
                    </div>
                </div>

            </section>

            {/* RECOMMENDED DOCTORS */}

            <section className="doctor-recommendations-section">
                <RecommendedDoctors
                    onViewProfile={handleViewProfile}
                    onBookAppointment={handleBookAppointment}
                />
            </section>

            {/* DOCTOR DIRECTORY */}

            <section
                className="doctor-directory-section"
                id="doctor-directory"
            >

                <div className="doctor-section-heading">
                    <div>
                        <span className="doctor-section-eyebrow">
                            EXPLORE SPECIALISTS
                        </span>

                        <h2>Find Your Doctor</h2>

                        <p>
                            Browse the demo directory and compare available
                            consultation options.
                        </p>
                    </div>

                    <div className="doctor-directory-count">
                        {filteredDoctors.length} Doctors Found
                    </div>
                </div>

                <DoctorFilters
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onClearFilters={handleClearFilters}
                />

                {filteredDoctors.length > 0 ? (
                    <div className="doctor-directory-grid">
                        {filteredDoctors.map((doctor) => (
                            <DoctorCard
                                key={doctor.id}
                                doctor={doctor}
                                onViewProfile={handleViewProfile}
                                onBookAppointment={handleBookAppointment}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="doctor-no-results">
                        <Stethoscope size={35} />

                        <h3>No Doctors Found</h3>

                        <p>
                            Try changing your search or filter preferences.
                        </p>

                        <button
                            type="button"
                            onClick={handleClearFilters}
                        >
                            Clear Filters
                        </button>
                    </div>
                )}

            </section>

            {/* INFORMATION NOTICE */}

            <section className="doctor-information-panel">
                <ShieldCheck size={22} />

                <div>
                    <h3>Healthcare Information Notice</h3>

                    <p>
                        Doctor profiles, qualifications, hospitals, ratings,
                        fees and available slots are demonstration data.
                        They are not verified medical listings, and bookings
                        do not create real hospital appointments.
                    </p>
                </div>
            </section>

            {/* DOCTOR PROFILE MODAL */}

            {showProfile && selectedDoctor && (
                <DoctorProfile
                    doctor={selectedDoctor}
                    onClose={handleCloseModal}
                    onBookAppointment={handleBookAppointment}
                />
            )}

            {/* APPOINTMENT BOOKING MODAL */}

            {showBooking && selectedDoctor && (
                <AppointmentModal
                    doctor={selectedDoctor}
                    anchorRect={bookingAnchor}
                    onClose={handleCloseModal}
                    onConfirmBooking={handleConfirmBooking}
                />
            )}


        </main>
    );
}

export default DoctorAppointment;

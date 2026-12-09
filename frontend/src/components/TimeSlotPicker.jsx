import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
    CalendarDays,
    Clock,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
} from "lucide-react";

function TimeSlotPicker({
    doctor,
    selectedDate,
    selectedTime,
    onDateChange,
    onTimeChange,
}) {
    const [currentMonth, setCurrentMonth] = useState(() => {
        const today = new Date();

        return new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );
    });

    const today = useMemo(() => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    }, []);

    const availableDates = useMemo(() => {
        const dates = [];
        const date = new Date(today);

        for (let i = 0; i < 30; i++) {
            const dayName = date.toLocaleDateString("en-US", {
                weekday: "long",
            });

            if (doctor.availability.includes(dayName)) {
                dates.push(new Date(date));
            }

            date.setDate(date.getDate() + 1);
        }

        return dates;
    }, [doctor.availability, today]);

    const availableTimes = useMemo(() => {
        if (!selectedDate) return [];

        const date = new Date(`${selectedDate}T00:00:00`);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "long",
        });

        if (!doctor.availability.includes(dayName)) {
            return [];
        }

        return doctor.timeSlots;
    }, [doctor, selectedDate]);

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        const days = [];

        for (let i = 0; i < firstDay; i++) {
            days.push(null);
        }

        for (let day = 1; day <= totalDays; day++) {
            days.push(day);
        }

        return days;
    }, [currentMonth]);

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const changeMonth = (direction) => {
        setCurrentMonth((previous) => {
            return new Date(
                previous.getFullYear(),
                previous.getMonth() + direction,
                1
            );
        });
    };

    const isAvailableDate = (day) => {
        if (!day) return false;

        const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
        );

        date.setHours(0, 0, 0, 0);

        return (
            date >= today &&
            availableDates.some(
                (availableDate) =>
                    formatDate(availableDate) === formatDate(date)
            )
        );
    };

    const handleDateSelect = (day) => {
        if (!isAvailableDate(day)) return;

        const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
        );

        onDateChange(formatDate(date));
        onTimeChange("");
    };

    const isSelectedDate = (day) => {
        if (!day || !selectedDate) return false;

        const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
        );

        return formatDate(date) === selectedDate;
    };

    const formatSelectedDate = () => {
        if (!selectedDate) return "No date selected";

        return new Date(
            `${selectedDate}T00:00:00`
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    return (
        <section className="time-slot-picker">

            {/* Heading */}
            <div className="slot-picker-heading">
                <div className="slot-heading-icon">
                    <CalendarDays size={20} />
                </div>

                <div>
                    <h3>Select Appointment Date</h3>
                    <p>Choose an available consultation date.</p>
                </div>
            </div>

            {/* Calendar */}
            <div className="appointment-calendar">

                <div className="calendar-header">
                    <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        disabled={
                            currentMonth.getFullYear() === today.getFullYear() &&
                            currentMonth.getMonth() === today.getMonth()
                        }
                        aria-label="Previous month"
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <h4>
                        {currentMonth.toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                        })}
                    </h4>

                    <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        aria-label="Next month"
                    >
                        <ChevronRight size={19} />
                    </button>
                </div>

                <div className="calendar-weekdays">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                            <span key={day}>{day}</span>
                        )
                    )}
                </div>

                <div className="calendar-grid">
                    {calendarDays.map((day, index) => (
                        <button
                            key={index}
                            type="button"
                            disabled={!isAvailableDate(day)}
                            className={`
                                calendar-day
                                ${isAvailableDate(day) ? "available" : ""}
                                ${isSelectedDate(day) ? "selected" : ""}
                            `}
                            onClick={() => handleDateSelect(day)}
                        >
                            {day || ""}
                        </button>
                    ))}
                </div>

                <div className="calendar-legend">
                    <span>
                        <i className="legend-dot available-dot" />
                        Available
                    </span>

                    <span>
                        <i className="legend-dot unavailable-dot" />
                        Unavailable
                    </span>
                </div>
            </div>

            {/* Selected Date */}
            <div className="selected-date-display">
                <CalendarDays size={17} />

                <div>
                    <small>Selected Appointment Date</small>
                    <strong>{formatSelectedDate()}</strong>
                </div>

                {selectedDate && (
                    <CheckCircle2 size={19} className="date-confirm-icon" />
                )}
            </div>

            {/* Time Slots */}
            <div className="time-slots-section">

                <div className="time-slots-heading">
                    <div>
                        <Clock size={18} />
                        <h4>Available Time Slots</h4>
                    </div>

                    {selectedDate && (
                        <span>{availableTimes.length} Slots</span>
                    )}
                </div>

                {!selectedDate ? (
                    <div className="slot-empty-state">
                        <CalendarDays size={27} />

                        <p>
                            Please select an appointment date first.
                        </p>
                    </div>
                ) : availableTimes.length > 0 ? (
                    <div className="time-slots-grid">

                        {availableTimes.map((time, index) => (
                            <motion.button
                                key={time}
                                type="button"
                                className={`
                                    time-slot-button
                                    ${selectedTime === time ? "selected" : ""}
                                `}
                                onClick={() => onTimeChange(time)}
                                whileTap={{ scale: 0.96 }}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: index * 0.04,
                                }}
                            >
                                {time}

                                {selectedTime === time && (
                                    <CheckCircle2 size={14} />
                                )}
                            </motion.button>
                        ))}

                    </div>
                ) : (
                    <div className="slot-empty-state">
                        <Clock size={27} />

                        <p>
                            No consultation slots are available for this date.
                        </p>
                    </div>
                )}

            </div>

            {/* Selection Summary */}
            {selectedDate && selectedTime && (
                <motion.div
                    className="slot-selection-summary"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <CheckCircle2 size={18} />

                    <span>
                        Selected: {formatSelectedDate()} at {selectedTime}
                    </span>
                </motion.div>
            )}

            <p className="slot-picker-disclaimer">
                Availability is demonstration data. Selecting a slot does
                not reserve or confirm a real medical appointment.
            </p>

        </section>
    );
}

export default TimeSlotPicker;

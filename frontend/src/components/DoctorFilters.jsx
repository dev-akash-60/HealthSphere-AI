import { useState } from "react";
import {
    Search,
    SlidersHorizontal,
    X,
    RotateCcw,
} from "lucide-react";

import {
    specializations,
    consultationTypes,
} from "../data/doctors";

function DoctorFilters({ filters, onFilterChange, onClearFilters }) {
    const [showFilters, setShowFilters] = useState(false);

    return (
        <section className="doctor-filters">

            {/* Search Bar */}
            <div className="doctor-search-wrapper">
                <Search size={19} />

                <input
                    type="text"
                    placeholder="Search doctors, hospitals or specializations..."
                    value={filters.search}
                    onChange={(e) =>
                        onFilterChange("search", e.target.value)
                    }
                />

                {filters.search && (
                    <button
                        type="button"
                        className="search-clear-button"
                        onClick={() => onFilterChange("search", "")}
                    >
                        <X size={17} />
                    </button>
                )}
            </div>

            {/* Filter Controls */}
            <div className="doctor-filter-toolbar">

                <button
                    type="button"
                    className={`filter-toggle-button ${showFilters ? "active" : ""}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <SlidersHorizontal size={17} />
                    Filters
                </button>

                <button
                    type="button"
                    className="clear-filters-button"
                    onClick={onClearFilters}
                >
                    <RotateCcw size={15} />
                    Clear All
                </button>

            </div>

            {/* Expandable Filters */}
            {showFilters && (
                <div className="doctor-filter-panel">

                    {/* Specialization */}
                    <div className="filter-group">
                        <label htmlFor="doctor-specialization">
                            Specialization
                        </label>

                        <select
                            id="doctor-specialization"
                            value={filters.specialization}
                            onChange={(e) =>
                                onFilterChange(
                                    "specialization",
                                    e.target.value
                                )
                            }
                        >
                            {specializations.map((specialization) => (
                                <option
                                    value={specialization}
                                    key={specialization}
                                >
                                    {specialization}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Consultation Type */}
                    <div className="filter-group">
                        <label htmlFor="consultation-type">
                            Consultation Type
                        </label>

                        <select
                            id="consultation-type"
                            value={filters.consultationType}
                            onChange={(e) =>
                                onFilterChange(
                                    "consultationType",
                                    e.target.value
                                )
                            }
                        >
                            {consultationTypes.map((type) => (
                                <option value={type} key={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Maximum Fee */}
                    <div className="filter-group">
                        <label htmlFor="maximum-fee">
                            Maximum Fee: ₹{filters.maxFee}
                        </label>

                        <input
                            id="maximum-fee"
                            type="range"
                            min="0"
                            max="2000"
                            step="100"
                            value={filters.maxFee}
                            onChange={(e) =>
                                onFilterChange(
                                    "maxFee",
                                    Number(e.target.value)
                                )
                            }
                        />

                        <div className="fee-range-labels">
                            <span>₹0</span>
                            <span>₹2000+</span>
                        </div>
                    </div>

                </div>
            )}

        </section>
    );
}

export default DoctorFilters;
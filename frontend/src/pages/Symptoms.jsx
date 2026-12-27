import AIRecommendedDoctors from "../components/AIRecommendedDoctors";
import { useMemo, useState } from "react";
import {
    Search,
    Check,
    Activity,
    X,
    Sparkles,
    AlertTriangle,
    RotateCcw,
    ArrowLeft,
    Brain,
    CheckCircle2,
    Heart
} from "lucide-react";
import { predictDisease } from "../services/predictionService";
import { recordAIActivity } from "../utils/healthStats";
import "../styles/symptoms.css";

const symptomsList = [
    "itching",
    "skin_rash",
    "nodal_skin_eruptions",
    "continuous_sneezing",
    "shivering",
    "chills",
    "joint_pain",
    "stomach_pain",
    "acidity",
    "ulcers_on_tongue",
    "muscle_wasting",
    "vomiting",
    "burning_micturition",
    "spotting_ urination",
    "fatigue",
    "weight_gain",
    "anxiety",
    "cold_hands_and_feets",
    "mood_swings",
    "weight_loss",
    "restlessness",
    "lethargy",
    "patches_in_throat",
    "irregular_sugar_level",
    "cough",
    "high_fever",
    "sunken_eyes",
    "breathlessness",
    "sweating",
    "dehydration",
    "indigestion",
    "headache",
    "yellowish_skin",
    "dark_urine",
    "nausea",
    "loss_of_appetite",
    "pain_behind_the_eyes",
    "back_pain",
    "constipation",
    "abdominal_pain",
    "diarrhoea",
    "mild_fever",
    "yellow_urine",
    "yellowing_of_eyes",
    "acute_liver_failure",
    "fluid_overload",
    "swelling_of_stomach",
    "swelled_lymph_nodes",
    "malaise",
    "blurred_and_distorted_vision",
    "phlegm",
    "throat_irritation",
    "redness_of_eyes",
    "sinus_pressure",
    "runny_nose",
    "congestion",
    "chest_pain",
    "weakness_in_limbs",
    "fast_heart_rate",
    "pain_during_bowel_movements",
    "pain_in_anal_region",
    "bloody_stool",
    "irritation_in_anus",
    "neck_pain",
    "dizziness",
    "cramps",
    "bruising",
    "obesity",
    "swollen_legs",
    "swollen_blood_vessels",
    "puffy_face_and_eyes",
    "enlarged_thyroid",
    "brittle_nails",
    "swollen_extremities",
    "excessive_hunger",
    "extra_marital_contacts",
    "drying_and_tingling_lips",
    "slurred_speech",
    "knee_pain",
    "hip_joint_pain",
    "muscle_weakness",
    "stiff_neck",
    "swelling_joints",
    "movement_stiffness",
    "spinning_movements",
    "loss_of_balance",
    "unsteadiness",
    "weakness_of_one_body_side",
    "loss_of_smell",
    "bladder_discomfort",
    "foul_smell_of urine",
    "continuous_feel_of_urine",
    "passage_of_gases",
    "internal_itching",
    "toxic_look_(typhos)",
    "depression",
    "irritability",
    "muscle_pain",
    "altered_sensorium",
    "red_spots_over_body",
    "belly_pain",
    "abnormal_menstruation",
    "dischromic _patches",
    "watering_from_eyes",
    "increased_appetite",
    "polyuria",
    "family_history",
    "mucoid_sputum",
    "rusty_sputum",
    "lack_of_concentration",
    "visual_disturbances",
    "receiving_blood_transfusion",
    "receiving_unsterile_injections",
    "coma",
    "stomach_bleeding",
    "distention_of_abdomen",
    "history_of_alcohol_consumption",
    "blood_in_sputum",
    "prominent_veins_on_calf",
    "palpitations",
    "painful_walking",
    "pus_filled_pimples",
    "blackheads",
    "scurring",
    "skin_peeling",
    "silver_like_dusting",
    "small_dents_in_nails",
    "inflammatory_nails",
    "blister",
    "red_sore_around_nose",
    "yellow_crust_ooze",
];

const formatText = (text) => {
    if (!text) return "";

    return String(text)
        .replaceAll("_", " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
};

const toPercentage = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return 0;
    return Math.min(100, Math.max(0, num > 1 ? num : num * 100));
};

const HIGH_RISK_SYMPTOMS = [
    "chest_pain",
    "breathlessness",
    "acute_liver_failure",
    "coma",
    "stomach_bleeding",
    "blood_in_sputum",
    "bloody_stool",
    "weakness_of_one_body_side",
    "slurred_speech",
    "altered_sensorium",
    "high_fever",
];

const HIGH_RISK_DISEASES = [
    "heart attack",
    "stroke",
    "paralysis",
    "hepatitis",
    "tuberculosis",
    "pneumonia",
    "dengue",
    "malaria",
    "typhoid",
    "jaundice",
    "aids",
];

function deriveSymptomRiskLevel(symptoms = [], result = null) {
    const hasHighRiskSymptom = symptoms.some((s) =>
        HIGH_RISK_SYMPTOMS.includes(s)
    );

    const diseaseText = String(
        result?.predicted_disease ??
        result?.disease ??
        result?.prediction ??
        result?.prognosis ??
        ""
    ).toLowerCase();

    const hasHighRiskDisease = HIGH_RISK_DISEASES.some((kw) =>
        diseaseText.includes(kw)
    );

    if (hasHighRiskSymptom || hasHighRiskDisease) {
        return "HIGH";
    }
    if (symptoms.length >= 4) {
        return "MODERATE";
    }
    return "LOW";
}

export default function Symptoms() {
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [predictionResult, setPredictionResult] = useState(null);

    const toggleSymptom = (symptom) => {
        setSelectedSymptoms((current) =>
            current.includes(symptom)
                ? current.filter((item) => item !== symptom)
                : [...current, symptom]
        );
        setError("");
    };

    const clearAll = () => {
        setSelectedSymptoms([]);
        setError("");
    };

    const handleNewPrediction = () => {
        setPredictionResult(null);
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleResetAndStartOver = () => {
        setPredictionResult(null);
        setSelectedSymptoms([]);
        setSearch("");
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handlePrediction = async () => {
        if (selectedSymptoms.length === 0) {
            setError("Please select at least one symptom to run an analysis.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const result = await predictDisease(selectedSymptoms);

            recordAIActivity({
                module: "symptoms",
                incrementPrediction: true,
                riskLevel: deriveSymptomRiskLevel(selectedSymptoms, result),
            });

            setPredictionResult(result);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            console.error("Prediction error:", err);
            setError(
                err?.response?.data?.detail ||
                "Prediction failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredSymptoms = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return symptomsList;

        return symptomsList.filter((symptom) => {
            const formatted = formatText(symptom).toLowerCase();
            return (
                symptom.toLowerCase().includes(query) ||
                formatted.includes(query)
            );
        });
    }, [search]);

    const currentRisk =
        selectedSymptoms.length > 0
            ? deriveSymptomRiskLevel(selectedSymptoms, predictionResult)
            : null;

    // ---------------------------------------------------------
    // RESULT VIEW (shown after prediction completes)
    // ---------------------------------------------------------
    if (predictionResult) {
        const disease =
            predictionResult?.disease ||
            predictionResult?.prediction ||
            predictionResult?.predicted_disease ||
            predictionResult?.prognosis ||
            "Unknown";

        const predictions =
            predictionResult?.top_predictions ||
            predictionResult?.predictions ||
            [];

        return (
            <div className="prediction-page">
                <div className="prediction-ambient" aria-hidden="true">
                    <div className="ambient-orb orb-1" />
                    <div className="ambient-orb orb-2" />
                    <div className="ambient-orb orb-3" />
                </div>

                <div className="prediction-container">
                    {/* HEADER */}
                    <div className="prediction-header">
                        <button
                            type="button"
                            className="back-button"
                            onClick={handleNewPrediction}
                        >
                            <ArrowLeft size={20} />
                            Edit Symptoms
                        </button>

                        <div className="prediction-title">
                            <div className="prediction-icon">
                                <Brain size={30} />
                            </div>

                            <div>
                                <h1>HealthSphere AI</h1>
                                <p>Disease Prediction</p>
                            </div>
                        </div>
                    </div>

                    {/* MAIN RESULT */}
                    <div className="main-result-card">
                        <CheckCircle2 size={48} className="result-icon" />

                        <p className="result-label">Predicted Disease</p>

                        <h2>{formatText(disease)}</h2>
                    </div>

                    {/* TOP PREDICTIONS */}
                    {predictions.length > 0 && (
                        <div className="predictions-card">
                            <div className="card-heading">
                                <Brain size={22} />
                                <h2>Possible Conditions</h2>
                            </div>

                            {predictions.map((item, index) => {
                                const name =
                                    item.disease ||
                                    item.prediction ||
                                    item.label ||
                                    "Unknown";

                                const probability = toPercentage(
                                    item.probability ?? item.confidence ?? 0
                                );

                                return (
                                    <div
                                        className="prediction-row"
                                        key={`${name}-${index}`}
                                    >
                                        <div className="prediction-name">
                                            <span className="rank">
                                                #{index + 1}
                                            </span>
                                            <span>{formatText(name)}</span>
                                        </div>

                                        <div className="probability-container">
                                            <div className="probability-bar">
                                                <div
                                                    className="probability-fill"
                                                    style={{
                                                        width: `${probability}%`,
                                                    }}
                                                />
                                            </div>
                                            <strong>
                                                {probability.toFixed(2)}%
                                            </strong>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* SELECTED SYMPTOMS */}
                    <div className="symptoms-card">
                        <div className="card-heading">
                            <CheckCircle2 size={22} />
                            <h2>Symptoms Analyzed</h2>
                        </div>

                        <div className="symptoms-list">
                            {selectedSymptoms.map((symptom) => (
                                <span
                                    className="symptom-tag"
                                    key={symptom}
                                >
                                    {formatText(symptom)}
                                </span>
                            ))}
                        </div>
                    </div>
                    {/* AI RECOMMENDED DOCTORS */}
                    <AIRecommendedDoctors
                        condition={disease}
                    />

                    {/* DISCLAIMER */}
                    <div className="medical-disclaimer">
                        <AlertTriangle size={20} />

                        <div>
                            <strong>Medical Disclaimer</strong>
                            <p>
                                This AI prediction is for informational
                                purposes only. It is not a medical
                                diagnosis and should not replace advice
                                from a qualified healthcare professional.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="new-prediction-button"
                        onClick={handleResetAndStartOver}
                    >
                        New Prediction
                    </button>
                </div>
            </div>
        );
    }

    // ---------------------------------------------------------
    // SYMPTOM SELECTION VIEW
    // ---------------------------------------------------------
    return (
        <div className="symptoms-page">
            <div className="prediction-ambient" aria-hidden="true">
                <div className="ambient-orb orb-1" />
                <div className="ambient-orb orb-2" />
                <div className="ambient-orb orb-3" />
            </div>

            <div className="symptoms-container">
                <header className="symptoms-header">
                    <div className="prediction-badge">
                        <span className="badge-dot" />
                        AI Symptom Analyzer
                    </div>
                    <h1>Disease Prediction</h1>
                    <p>
                        Search and select the symptoms you are experiencing. Our
                        AI model evaluates your combination to highlight
                        potential conditions for informational reference.
                    </p>
                </header>

                {/* Search Bar */}
                <div className="symptom-search">
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Search symptoms (e.g., high fever, skin rash, cough)..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search symptoms"
                    />
                    {search && (
                        <button
                            type="button"
                            className="search-clear-btn"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                {/* Toolbar */}
                <div className="symptoms-toolbar">
                    <div className="toolbar-left">
                        <div className="selected-count">
                            Selected: <strong>{selectedSymptoms.length}</strong>
                        </div>

                        {currentRisk && (
                            <div
                                className={`risk-indicator risk-${currentRisk.toLowerCase()}`}
                            >
                                {currentRisk === "HIGH" && (
                                    <AlertTriangle size={14} />
                                )}
                                Priority: <strong>{currentRisk}</strong>
                            </div>
                        )}
                    </div>

                    {selectedSymptoms.length > 0 && (
                        <button
                            type="button"
                            className="clear-all-btn"
                            onClick={clearAll}
                        >
                            <RotateCcw size={14} />
                            Clear all
                        </button>
                    )}
                </div>

                {/* Selected Symptom Chips */}
                {selectedSymptoms.length > 0 && (
                    <div className="selected-symptoms">
                        {selectedSymptoms.map((symptom) => {
                            const isHighRisk =
                                HIGH_RISK_SYMPTOMS.includes(symptom);

                            return (
                                <button
                                    key={symptom}
                                    type="button"
                                    className={isHighRisk ? "chip-high-risk" : ""}
                                    onClick={() => toggleSymptom(symptom)}
                                    title="Click to remove"
                                >
                                    {formatText(symptom)}
                                    <X size={14} />
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Symptom Grid */}
                {filteredSymptoms.length > 0 ? (
                    <div className="symptoms-grid">
                        {filteredSymptoms.map((symptom) => {
                            const selected = selectedSymptoms.includes(symptom);

                            return (
                                <button
                                    key={symptom}
                                    type="button"
                                    aria-pressed={selected}
                                    className={
                                        selected
                                            ? "symptom-card selected"
                                            : "symptom-card"
                                    }
                                    onClick={() => toggleSymptom(symptom)}
                                >
                                    {selected && <Check size={16} />}
                                    <span>{formatText(symptom)}</span>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="symptoms-empty-search">
                        <Search size={28} />
                        <p>
                            No symptoms matched <strong>"{search}"</strong>.
                        </p>
                        <button type="button" onClick={() => setSearch("")}>
                            Reset Search
                        </button>
                    </div>
                )}

                {/* Error Banner */}
                {error && (
                    <div className="prediction-error" role="alert">
                        <AlertTriangle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Sticky Predict CTA */}
                <button
                    type="button"
                    className="predict-button"
                    onClick={handlePrediction}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <Heart size={20} className="activity-icon" />
                            Analyzing Symptoms...
                        </>
                    ) : (
                        <>
                            <Sparkles size={19} />
                            {selectedSymptoms.length > 0
                                ? `Predict Disease (${selectedSymptoms.length})`
                                : "Predict Disease"}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
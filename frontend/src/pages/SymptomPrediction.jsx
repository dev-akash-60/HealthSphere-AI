import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Brain,
    AlertTriangle,
    CheckCircle2,
} from "lucide-react";
import { recordAIActivity } from "../utils/healthStats";

import "../styles/symptomPrediction.css";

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

const HIGH_RISK_KEYWORDS = [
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

export default function SymptomPrediction() {
    const location = useLocation();
    const navigate = useNavigate();
    const hasLoggedRef = useRef(false);

    const result = location.state?.result;
    const symptoms = location.state?.symptoms || [];
    const alreadyRecorded = Boolean(location.state?.recorded);

    const disease =
        result?.disease ||
        result?.prediction ||
        result?.predicted_disease ||
        result?.prognosis ||
        "Unknown";

    const predictions =
        result?.top_predictions ||
        result?.predictions ||
        [];

    // Only log if Symptoms.jsx did not already record this prediction
    useEffect(() => {
        if (!result || alreadyRecorded || hasLoggedRef.current) return;
        hasLoggedRef.current = true;

        const diseaseLower = String(disease).toLowerCase();
        const riskLevel = HIGH_RISK_KEYWORDS.some((kw) =>
            diseaseLower.includes(kw)
        )
            ? "HIGH"
            : symptoms.length >= 4
                ? "MODERATE"
                : "LOW";

        recordAIActivity({
            module: "symptoms",
            incrementPrediction: true,
            riskLevel,
        });
    }, [result, alreadyRecorded, disease, symptoms.length]);

    if (!result) {
        return (
            <div className="prediction-page">
                <div className="prediction-empty">
                    <AlertTriangle size={45} />
                    <h2>No Prediction Available</h2>
                    <p>No prediction data was received.</p>

                    <button
                        type="button"
                        onClick={() => navigate("/symptoms")}
                    >
                        <ArrowLeft size={18} />
                        Select Symptoms
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="prediction-page">
            <div className="prediction-container">
                {/* HEADER */}
                <div className="prediction-header">
                    <button
                        type="button"
                        className="back-button"
                        onClick={() => navigate("/symptoms")}
                    >
                        <ArrowLeft size={20} />
                        Back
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

                {/* RESULT */}
                <div className="main-result-card">
                    <CheckCircle2
                        size={48}
                        className="result-icon"
                    />

                    <p className="result-label">
                        Predicted Disease
                    </p>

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
                        {symptoms.map((symptom) => (
                            <span
                                className="symptom-tag"
                                key={symptom}
                            >
                                {formatText(symptom)}
                            </span>
                        ))}
                    </div>
                </div>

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
                    onClick={() => navigate("/symptoms")}
                >
                    New Prediction
                </button>
            </div>
        </div>
    );
}
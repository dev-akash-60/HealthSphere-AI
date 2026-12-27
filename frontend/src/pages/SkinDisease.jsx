import { useState, useEffect, useRef } from "react";
import { recordAIActivity } from "../utils/healthStats";
import AIRecommendedDoctors from "../components/AIRecommendedDoctors";
import "../styles/skinDisease.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function formatDiseaseName(name = "") {
    return name
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function deriveSkinRiskLevel(result) {
    const disease = (result?.predicted_disease || "").toLowerCase();
    const confidence = Number(result?.confidence || 0);

    const highRiskKeywords = [
        "melanoma",
        "carcinoma",
        "malignant",
        "basal",
        "squamous",
        "cancer",
    ];
    const moderateRiskKeywords = [
        "actinic",
        "keratosis",
        "psoriasis",
        "eczema",
        "dermatitis",
        "infection",
        "tinea",
        "herpes",
    ];

    if (highRiskKeywords.some((kw) => disease.includes(kw))) {
        return confidence >= 40 ? "HIGH" : "MODERATE";
    }
    if (moderateRiskKeywords.some((kw) => disease.includes(kw))) {
        return confidence >= 65 ? "HIGH" : "MODERATE";
    }
    if (confidence >= 80) return "MODERATE";
    return "LOW";
}

export default function SkinDisease() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [dropCaptured, setDropCaptured] = useState(false);

    const fileInputRef = useRef(null);
    const dragCounter = useRef(0);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleCardMouseMove = (e) => {
        if (window.matchMedia("(pointer: coarse)").matches) return;
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -3.5;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 3.5;

        card.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
        card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    };

    const handleCardMouseLeave = (e) => {
        const card = e.currentTarget;
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
    };

    const processSelectedFile = (selectedFile, fromDrop = false) => {
        if (!selectedFile) return;

        setResult(null);
        setError("");

        if (!selectedFile.type.startsWith("image/")) {
            setError("Invalid format. Please upload a JPG, PNG, or WEBP image.");
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File exceeds the 10 MB limit.");
            return;
        }

        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));

        if (fromDrop) {
            setDropCaptured(true);
            setTimeout(() => setDropCaptured(false), 750);
        }
    };

    const handleFileChange = (event) => {
        processSelectedFile(event.target.files?.[0], false);
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current += 1;
        setIsDragging(true);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current -= 1;
        if (dragCounter.current <= 0) {
            dragCounter.current = 0;
            setIsDragging(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current = 0;
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files?.[0];
        processSelectedFile(droppedFile, true);
    };

    const handlePrediction = async () => {
        if (!file) {
            setError("Please upload a skin image first.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch(`${API_URL}/api/skin-disease/predict`, {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Skin analysis failed.");
            }

            setResult(data.result);

            // Sync prediction count, risk level & health score to Dashboard
            recordAIActivity({
                module: "skin-disease",
                incrementPrediction: true,
                riskLevel: deriveSkinRiskLevel(data.result),
            });
        } catch (err) {
            setError(err.message || "Unable to connect to the diagnostic server.");
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFile(null);
        setPreview("");
        setResult(null);
        setError("");
        setDropCaptured(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="skin-page">
            <div className="skin-ambient-orb orb-1" aria-hidden="true" />
            <div className="skin-ambient-orb orb-2" aria-hidden="true" />
            <div className="skin-grid-overlay" aria-hidden="true" />

            <header className="skin-header">
                <div className="skin-eyebrow">
                    <span className="status-pulse" />
                    <span>DERMATOLOGICAL VISION ENGINE</span>
                    <span className="eyebrow-divider">/</span>
                    <span className="eyebrow-version">v2.4 PRO</span>
                </div>

                <h1>
                    Skin Lesion <span>Classification</span>
                </h1>

                <p>
                    Upload or drop a high-resolution dermatological photograph for
                    multi-class neural network feature extraction and probability scoring.
                </p>
            </header>

            <main className="skin-main">
                {/* LEFT CARD: OBSIDIAN & WHITE ROTATING BEZEL */}
                <section
                    className={`premium-card-frame skin-upload-card ${isDragging ? "is-card-dragging" : ""
                        }`}
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                >
                    <div className="bezel-ambient-halo" aria-hidden="true" />

                    <div className="premium-card-shell">
                        <div className="card-specular-sheen" aria-hidden="true" />

                        <div className="skin-card-heading">
                            <div className="heading-left">
                                <h2>Specimen Input</h2>
                                <span className="sub-label">Optical Capture Chamber</span>
                            </div>
                            <span className="format-badge">JPG • PNG • WEBP</span>
                        </div>

                        <label
                            htmlFor="skin-image-input"
                            className={`skin-upload-area ${isDragging ? "dragging" : ""} ${preview ? "has-preview" : ""
                                } ${dropCaptured ? "drop-captured" : ""}`}
                            onDragEnter={handleDragEnter}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {/* Precision Viewfinder Brackets */}
                            <div className="focus-brackets" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                                <i />
                            </div>

                            {/* 3D Perspective Grid & Sonar Vortex on Drag */}
                            <div className="drop-vortex-layer" aria-hidden="true">
                                <div className="drop-perspective-grid" />
                                <div className="vortex-ring ring-1" />
                                <div className="vortex-ring ring-2" />
                                <div className="vortex-ring ring-3" />
                            </div>

                            {/* Flash Ripple on Successful Drop */}
                            {dropCaptured && (
                                <div className="drop-capture-flash" aria-hidden="true" />
                            )}

                            {preview ? (
                                <div className="preview-stage">
                                    <img
                                        src={preview}
                                        alt="Selected skin specimen"
                                        className="skin-preview"
                                    />

                                    <div className="hud-corners" aria-hidden="true">
                                        <span />
                                        <span />
                                        <span />
                                        <span />
                                    </div>

                                    {isDragging && (
                                        <div className="drag-replace-overlay">
                                            <span>Release to Replace Specimen</span>
                                        </div>
                                    )}

                                    {/* Matrix Grid & Laser Scanning Animation */}
                                    {loading && (
                                        <div className="scanner-overlay" aria-hidden="true">
                                            <div className="scanner-grid-primary" />
                                            <div className="scanner-grid-fine" />
                                            <div className="scanner-nodes" />
                                            <div className="scanner-sweep-glow" />
                                            <div className="scanner-beam" />
                                            <div className="scanner-hud-tag">
                                                SCANNING DERMAL MATRIX...
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="skin-upload-placeholder">
                                    <div className="skin-upload-icon-3d">
                                        <svg
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="17 8 12 3 7 8" />
                                            <line x1="12" y1="3" x2="12" y2="15" />
                                        </svg>
                                    </div>

                                    <h3>
                                        {isDragging
                                            ? "Release Image to Lock Specimen"
                                            : "Drag & drop specimen image"}
                                    </h3>
                                    <p>
                                        {isDragging
                                            ? "Optical chamber ready for capture"
                                            : "or click anywhere inside the chamber to browse"}
                                    </p>
                                    <small>MAX PAYLOAD: 10 MB</small>
                                </div>
                            )}
                        </label>

                        <input
                            ref={fileInputRef}
                            id="skin-image-input"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileChange}
                            hidden
                        />

                        {file && (
                            <div className="skin-file-info">
                                <div className="file-meta">
                                    <span className="file-dot" />
                                    <span className="file-name">{file.name}</span>
                                </div>
                                <span className="file-size">
                                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                                </span>
                            </div>
                        )}

                        {error && (
                            <div className="skin-error" role="alert">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="skin-actions">
                            <button
                                type="button"
                                className="skin-analyze-btn"
                                onClick={handlePrediction}
                                disabled={!file || loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="btn-spinner" />
                                        Scanning Neural Grid...
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="lucide lucide-scan-box preview-icon"
                                        >
                                            <path d="M12 12v5.5" />
                                            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                                            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                                            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                                            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                                            <path d="M7.264 9.252 12 12l4.737-2.748" />
                                            <path d="M7.995 8.514A2 2 0 0 0 7 10.244v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 17 13.76v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z" />
                                        </svg>
                                        Analyze Skin Image
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="skin-reset-btn"
                                onClick={handleReset}
                                disabled={loading || (!file && !result)}
                            >
                                Reset
                            </button>
                        </div>

                        <p className="skin-upload-note">
                            Ensure diffuse lighting and sharp focus on the lesion boundary for
                            optimal neural inference.
                        </p>
                    </div>
                </section>

                {/* RIGHT CARD: OBSIDIAN & WHITE ROTATING BEZEL */}
                <section
                    className="premium-card-frame skin-result-card"
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                >
                    <div className="bezel-ambient-halo" aria-hidden="true" />

                    <div className="premium-card-shell">
                        <div className="card-specular-sheen" aria-hidden="true" />

                        <div className="skin-card-heading">
                            <div className="heading-left">
                                <h2>Diagnostic Telemetry</h2>
                                <span className="sub-label">Softmax Distribution</span>
                            </div>
                            <span
                                className={`status-pill ${result ? "active" : loading ? "scanning" : ""
                                    }`}
                            >
                                {result ? "COMPLETE" : loading ? "SCANNING" : "STANDBY"}
                            </span>
                        </div>

                        {!result && (
                            <div className="skin-empty-result">
                                <div className="holo-ring-container">
                                    <div className="holo-ring outer" />
                                    <div className="holo-ring middle" />
                                    <div className="holo-ring inner" />
                                    <div className="skin-result-symbol">AI</div>
                                </div>

                                <h3>
                                    {loading
                                        ? "Extracting Dermoscopic Features..."
                                        : "Awaiting Specimen"}
                                </h3>

                                <p>
                                    {loading
                                        ? "Evaluating pigmentation patterns, border asymmetry, and texture vectors across spatial grid nodes."
                                        : "Upload or drop an image to generate ranked classification probabilities."}
                                </p>
                            </div>
                        )}

                        {result && (
                            <div className="skin-result-content">
                                <div className="primary-diagnosis-box">
                                    <div className="diagnosis-top-tag">
                                        <span className="skin-result-label">
                                            PRIMARY CLASSIFICATION
                                        </span>
                                        <span className="model-tag">TOP-1 MATCH</span>
                                    </div>

                                    <h2 className="skin-disease-name">
                                        {formatDiseaseName(result.predicted_disease)}
                                    </h2>

                                    <div className="skin-confidence">
                                        <div className="confidence-header">
                                            <span>Confidence Score</span>
                                            <strong className="confidence-value">
                                                {Number(result.confidence).toFixed(1)}%
                                            </strong>
                                        </div>

                                        <div className="skin-progress-track">
                                            <div
                                                className="skin-progress-fill"
                                                style={{
                                                    width: `${Math.min(
                                                        Math.max(result.confidence, 0),
                                                        100
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="skin-top-predictions">
                                    <div className="differential-header">
                                        <h3>Differential Breakdown</h3>
                                        <span>PROBABILITY RANK</span>
                                    </div>

                                    <div className="predictions-list">
                                        {result.top_predictions?.map((item, index) => {
                                            const pct = Math.min(
                                                Math.max(item.confidence, 0),
                                                100
                                            );
                                            return (
                                                <div
                                                    className={`skin-prediction-row ${index === 0 ? "top-rank" : ""
                                                        }`}
                                                    key={item.disease}
                                                    style={{
                                                        animationDelay: `${index * 90}ms`,
                                                    }}
                                                >
                                                    <div className="row-top">
                                                        <div className="row-label">
                                                            <span className="skin-rank">
                                                                0{index + 1}
                                                            </span>
                                                            <span className="disease-title">
                                                                {formatDiseaseName(
                                                                    item.disease
                                                                )}
                                                            </span>
                                                        </div>
                                                        <strong className="row-pct">
                                                            {Number(
                                                                item.confidence
                                                            ).toFixed(1)}
                                                            %
                                                        </strong>
                                                    </div>

                                                    <div className="mini-bar-track">
                                                        <div
                                                            className="mini-bar-fill"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* AI RECOMMENDED DOCTORS */}
            {result && (() => {
                const detectedCondition =
                    result.predicted_disease ||
                    result.prediction ||
                    result.disease ||
                    result.top_predictions?.[0]?.disease ||
                    "";

                return detectedCondition ? (
                    <section className="skin-recommended-doctors">
                        <AIRecommendedDoctors
                            condition={formatDiseaseName(detectedCondition)}
                        />
                    </section>
                ) : null;
            })()}

            <footer className="skin-disclaimer">
                <div className="disclaimer-icon">
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                </div>
                <div>
                    <strong>Clinical & Medical Disclaimer</strong>
                    <p>
                        This system is an experimental computer-vision research tool and
                        does not provide medical diagnoses. Predictions may contain false
                        positives or false negatives. Never use this output to rule out
                        melanoma or any dermatological condition—always consult a
                        board-certified dermatologist.
                    </p>
                </div>
            </footer>
        </div>
    );
}
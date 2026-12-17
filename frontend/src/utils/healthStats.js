// src/utils/healthStats.js
const STATS_KEY = "healthsphere_activity";
const APPOINTMENTS_KEY = "healthsphere_appointments";

const defaultActivity = {
    predictionsCount: 0,
    modulesUsed: [], // e.g. ["symptoms", "diet-planner"]
    latestRiskLevel: null, // "LOW" | "MODERATE" | "HIGH" | null
    hasDietPlan: false,
    lastUpdated: null,
};

export function getActivityData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
        return { ...defaultActivity, ...(saved || {}) };
    } catch {
        return { ...defaultActivity };
    }
}

/**
 * Call this whenever a user completes an AI tool action:
 * recordAIActivity({ module: "symptoms", riskLevel: "MODERATE" })
 * recordAIActivity({ module: "skin-disease", riskLevel: "LOW" })
 * recordAIActivity({ module: "diet-planner", hasDietPlan: true })
 */
export function recordAIActivity({
    module,
    incrementPrediction = true,
    riskLevel = null,
    hasDietPlan = false,
} = {}) {
    const current = getActivityData();

    const updatedModules = module
        ? Array.from(new Set([...current.modulesUsed, module]))
        : current.modulesUsed;

    const updated = {
        ...current,
        predictionsCount: incrementPrediction
            ? current.predictionsCount + 1
            : current.predictionsCount,
        modulesUsed: updatedModules,
        latestRiskLevel: riskLevel || current.latestRiskLevel,
        hasDietPlan: hasDietPlan || current.hasDietPlan,
        lastUpdated: new Date().toISOString(),
    };

    localStorage.setItem(STATS_KEY, JSON.stringify(updated));
    // Notify open Dashboard tabs/listeners immediately
    window.dispatchEvent(new Event("healthsphere:stats-updated"));
    return updated;
}

export function computeDashboardMetrics() {
    const activity = getActivityData();

    let appointments = [];
    try {
        const parsed = JSON.parse(
            localStorage.getItem(APPOINTMENTS_KEY) || "[]"
        );
        appointments = Array.isArray(parsed) ? parsed : [];
    } catch {
        appointments = [];
    }

    const upcomingCount = appointments.filter(
        (a) => (a?.status || "").toLowerCase() === "upcoming"
    ).length;
    const completedCount = appointments.filter(
        (a) => (a?.status || "").toLowerCase() === "completed"
    ).length;

    // 1. AI Predictions count
    const predictionsCount = activity.predictionsCount;

    // 2. Risk Level (derived from latest AI check or appointment history)
    let riskLevel = activity.latestRiskLevel;
    let riskDetail = "Run an AI check to assess";

    if (!riskLevel) {
        if (predictionsCount === 0 && upcomingCount === 0) {
            riskLevel = "N/A";
            riskDetail = "No health checks logged yet";
        } else {
            riskLevel = "LOW";
            riskDetail = "Based on recent activity";
        }
    } else {
        riskDetail =
            riskLevel === "HIGH"
                ? "Follow-up consultation advised"
                : riskLevel === "MODERATE"
                    ? "Monitor symptoms closely"
                    : "Based on latest AI analysis";
    }

    // 3. Dynamic Health Score (starts at 72 baseline, adapts to engagement & risk)
    let score = 72;
    score += Math.min(activity.modulesUsed.length * 3, 12); // +3 per unique tool used (up to +12)
    score += Math.min(predictionsCount * 1, 6); // +1 per AI check (up to +6)
    score += Math.min((upcomingCount + completedCount) * 3, 6); // +3 per proactive booking (up to +6)
    if (activity.hasDietPlan) score += 4; // +4 for active diet plan

    if (riskLevel === "MODERATE") score -= 8;
    if (riskLevel === "HIGH") score -= 18;

    const clampedScore = Math.max(40, Math.min(99, score));
    const hasAnyActivity =
        predictionsCount > 0 ||
        appointments.length > 0 ||
        activity.modulesUsed.length > 0;

    return {
        healthScore: hasAnyActivity ? `${clampedScore}%` : "--",
        healthScoreDetail: hasAnyActivity
            ? `Updated from ${activity.modulesUsed.length || 1} active tool${activity.modulesUsed.length === 1 ? "" : "s"
            }`
            : "Complete a check to calculate",
        predictionsValue: String(predictionsCount).padStart(2, "0"),
        predictionsDetail:
            predictionsCount === 1
                ? "1 AI analysis completed"
                : `${predictionsCount} AI analyses completed`,
        appointmentsValue: String(upcomingCount).padStart(2, "0"),
        appointmentsDetail:
            upcomingCount === 1
                ? "1 upcoming consultation"
                : `${upcomingCount} upcoming consultations`,
        riskLevel,
        riskDetail,
        riskTone:
            riskLevel === "HIGH"
                ? "pink"
                : riskLevel === "MODERATE"
                    ? "violet"
                    : "green",
    };
}
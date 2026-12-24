import React, { useState, useEffect, useRef } from "react";
import {
    calculateNutrition,
    generateDietPlan,
} from "../services/dietService";

import "../styles/DietPlanner.css";

const initialProfile = {
    age: "",
    gender: "male",
    height: "",
    weight: "",
    activity_level: "moderate",
    goal: "maintain",
    diet_type: "vegetarian",
};

const DietPlanner = () => {
    const [profile, setProfile] = useState(initialProfile);
    const [nutrition, setNutrition] = useState(null);
    const [mealPlan, setMealPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const pageRef = useRef(null);

    // Lightweight Scroll-Reveal Observer
    useEffect(() => {
        const container = pageRef.current;
        if (!container) return;

        const elements = container.querySelectorAll(".scroll-reveal");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px",
            }
        );

        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [nutrition, mealPlan]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const validateProfile = () => {
        const age = Number(profile.age);
        const height = Number(profile.height);
        const weight = Number(profile.weight);

        if (!Number.isInteger(age) || age < 1 || age > 120) {
            return "Enter a valid age between 1 and 120.";
        }

        if (!Number.isFinite(height) || height <= 0 || height > 250) {
            return "Enter a valid height in centimetres.";
        }

        if (!Number.isFinite(weight) || weight <= 0 || weight > 500) {
            return "Enter a valid weight in kilograms.";
        }

        return "";
    };

    const handleGeneratePlan = async (event) => {
        event.preventDefault();

        setError("");
        setNutrition(null);
        setMealPlan(null);

        const validationError = validateProfile();

        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            age: Number(profile.age),
            gender: profile.gender,
            height: Number(profile.height),
            weight: Number(profile.weight),
            activity_level: profile.activity_level,
            goal: profile.goal,
            diet_type: profile.diet_type,
        };

        setLoading(true);

        try {
            const [nutritionResponse, planResponse] = await Promise.all([
                calculateNutrition(payload),
                generateDietPlan(payload),
            ]);

            if (!nutritionResponse.success || !planResponse.success) {
                throw new Error("Unable to generate your nutrition plan.");
            }

            setNutrition(nutritionResponse.data);
            setMealPlan(planResponse.data);
        } catch (err) {
            console.error("Diet Planner Error:", err);

            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to connect to the nutrition server."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (value, digits = 1) => {
        const number = Number(value);
        return Number.isFinite(number) ? number.toFixed(digits) : "0";
    };

    const MetricCard = ({ label, value, unit, description, delay = 0 }) => (
        <div
            className="nutrition-metric-card scroll-reveal"
            style={{ "--reveal-delay": `${delay}ms` }}
        >
            <span className="metric-label">{label}</span>
            <div className="metric-value">
                {value}
                <small>{unit}</small>
            </div>
            <span className="metric-description">{description}</span>
        </div>
    );

    const MacroCard = ({ label, value, unit, className, delay = 0 }) => (
        <div
            className={`macro-card ${className} scroll-reveal`}
            style={{ "--reveal-delay": `${delay}ms` }}
        >
            <span>{label}</span>
            <strong>
                {formatNumber(value)} {unit}
            </strong>
        </div>
    );

    const MealCard = ({ mealName, meal, delay = 0 }) => {
        if (!meal) return null;

        return (
            <div
                className="meal-card scroll-reveal"
                style={{ "--reveal-delay": `${delay}ms` }}
            >
                <div className="meal-card-header">
                    <div>
                        <span className="meal-eyebrow">NUTRITION PLAN</span>
                        <h3>{mealName}</h3>
                    </div>

                    <span className="meal-calories">
                        {formatNumber(meal.nutrition?.calories, 0)} kcal
                    </span>
                </div>

                <div className="meal-food-list">
                    {meal.foods?.map((food, index) => (
                        <div
                            className="meal-food-item"
                            key={`${food.dish_name}-${index}`}
                        >
                            <div className="food-information">
                                <strong>{food.dish_name}</strong>
                                <span>{food.food_role}</span>

                                {food.nutritional_warning && (
                                    <small className="food-warning">
                                        {food.nutritional_warning}
                                    </small>
                                )}
                            </div>

                            <div className="food-portion">
                                {formatNumber(food.portion_g)} g
                            </div>
                        </div>
                    ))}
                </div>

                <div className="meal-nutrition-summary">
                    <div>
                        <span>Protein</span>
                        <strong>{formatNumber(meal.nutrition?.protein)} g</strong>
                    </div>

                    <div>
                        <span>Carbs</span>
                        <strong>
                            {formatNumber(meal.nutrition?.carbohydrates)} g
                        </strong>
                    </div>

                    <div>
                        <span>Fat</span>
                        <strong>{formatNumber(meal.nutrition?.fat)} g</strong>
                    </div>
                </div>
            </div>
        );
    };

    const bodyMetrics = nutrition?.body_metrics;
    const calorieTargets = nutrition?.daily_nutrition_targets;
    const generatedPlan = mealPlan?.generated_meal_plan;

    return (
        <div className="diet-planner-page" ref={pageRef}>
            {/* GPU-ACCELERATED FLOATING PARTICLES */}
            <div className="diet-particles-layer" aria-hidden="true">
                <span className="particle p1"></span>
                <span className="particle p2"></span>
                <span className="particle p3"></span>
                <span className="particle p4"></span>
                <span className="particle p5"></span>
                <span className="particle p6"></span>
                <span className="particle p7"></span>
                <span className="particle p8"></span>
                <span className="particle p9"></span>
                <span className="particle p10"></span>
                <span className="particle p11"></span>
                <span className="particle p12"></span>
            </div>

            {/* PAGE HEADER */}
            <section className="diet-hero scroll-reveal">
                <div className="diet-hero-content">
                    <span className="diet-tag">
                        HEALTHSPHERE AI / NUTRITION INTELLIGENCE
                    </span>

                    <h1>
                        AI Diet <span>Planner</span>
                    </h1>

                    <p>
                        Intelligent nutrition planning powered by personalized
                        health metrics and AI-based food optimization.
                    </p>
                </div>

                <div className="diet-hero-orb">
                    <div className="diet-orb-inner">
                        <span>AI</span>
                        <small>NUTRITION</small>
                    </div>
                </div>
            </section>

            {/* PROFILE FORM */}
            <section
                className="diet-form-section scroll-reveal"
                style={{ "--reveal-delay": "100ms" }}
            >
                <div className="diet-section-heading">
                    <div>
                        <span className="diet-tag">PERSONALIZATION</span>
                        <h2>Your Nutrition Profile</h2>
                        <p>
                            Enter your details to calculate your nutritional
                            requirements.
                        </p>
                    </div>
                </div>

                <form className="diet-profile-form" onSubmit={handleGeneratePlan}>
                    <div className="diet-input-grid">
                        <div className="diet-input-group">
                            <label>Age</label>
                            <input
                                type="number"
                                name="age"
                                value={profile.age}
                                onChange={handleChange}
                                placeholder="Enter your age"
                                min="1"
                                max="120"
                                required
                            />
                        </div>

                        <div className="diet-input-group">
                            <label>Gender</label>
                            <select
                                name="gender"
                                value={profile.gender}
                                onChange={handleChange}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>

                        <div className="diet-input-group">
                            <label>Height (cm)</label>
                            <input
                                type="number"
                                name="height"
                                value={profile.height}
                                onChange={handleChange}
                                placeholder="Height in cm"
                                min="1"
                                max="250"
                                step="0.1"
                                required
                            />
                        </div>

                        <div className="diet-input-group">
                            <label>Weight (kg)</label>
                            <input
                                type="number"
                                name="weight"
                                value={profile.weight}
                                onChange={handleChange}
                                placeholder="Weight in kg"
                                min="1"
                                max="500"
                                step="0.1"
                                required
                            />
                        </div>

                        <div className="diet-input-group">
                            <label>Activity Level</label>
                            <select
                                name="activity_level"
                                value={profile.activity_level}
                                onChange={handleChange}
                            >
                                <option value="sedentary">Sedentary</option>
                                <option value="light">Lightly Active</option>
                                <option value="moderate">Moderately Active</option>
                                <option value="active">Very Active</option>
                                <option value="very_active">Extra Active</option>
                            </select>
                        </div>

                        <div className="diet-input-group">
                            <label>Health Goal</label>
                            <select
                                name="goal"
                                value={profile.goal}
                                onChange={handleChange}
                            >
                                <option value="weight_loss">Weight Loss</option>
                                <option value="maintain">Maintain Weight</option>
                                <option value="weight_gain">Weight Gain</option>
                            </select>
                        </div>

                        <div className="diet-input-group full-width">
                            <label>Diet Preference</label>

                            <div className="diet-preference-options">
                                {[
                                    ["vegetarian", "Vegetarian"],
                                    ["non_vegetarian", "Non-Vegetarian"],
                                    ["vegan", "Vegan"],
                                ].map(([value, label]) => (
                                    <button
                                        type="button"
                                        key={value}
                                        className={
                                            profile.diet_type === value
                                                ? "diet-option active"
                                                : "diet-option"
                                        }
                                        onClick={() =>
                                            setProfile((previous) => ({
                                                ...previous,
                                                diet_type: value,
                                            }))
                                        }
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {error && <div className="diet-error">{error}</div>}

                    <button
                        type="submit"
                        className="generate-diet-button"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="diet-loader"></span>
                                Generating Nutrition Plan...
                            </>
                        ) : (
                            <>
                                Generate My Nutrition Plan
                                <span>→</span>
                            </>
                        )}
                    </button>
                </form>
            </section>

            {/* RESULTS */}
            {nutrition && mealPlan && (
                <section className="diet-results">
                    <div className="diet-section-heading scroll-reveal">
                        <div>
                            <span className="diet-tag">YOUR HEALTH ANALYSIS</span>
                            <h2>Your Nutrition Overview</h2>
                            <p>
                                Your personalized nutrition calculations and
                                meal plan.
                            </p>
                        </div>
                    </div>

                    {/* BODY METRICS */}
                    <div className="nutrition-metrics-grid">
                        <MetricCard
                            label="BMI"
                            value={formatNumber(bodyMetrics?.bmi, 2)}
                            unit=""
                            description={bodyMetrics?.bmi_category || "BMI"}
                            delay={0}
                        />

                        <MetricCard
                            label="BMR"
                            value={formatNumber(bodyMetrics?.bmr, 0)}
                            unit="kcal"
                            description="Basal metabolic rate"
                            delay={80}
                        />

                        <MetricCard
                            label="TDEE"
                            value={formatNumber(bodyMetrics?.tdee, 0)}
                            unit="kcal"
                            description="Estimated daily energy expenditure"
                            delay={160}
                        />

                        <MetricCard
                            label="Daily Calories"
                            value={formatNumber(
                                nutrition.estimated_daily_calories,
                                0
                            )}
                            unit="kcal"
                            description="Estimated calorie target"
                            delay={240}
                        />
                    </div>

                    {/* MACROS */}
                    <div className="diet-macro-section">
                        <div className="diet-section-heading scroll-reveal">
                            <div>
                                <span className="diet-tag">DAILY NUTRITION</span>
                                <h2>Macronutrient Targets</h2>
                            </div>
                        </div>

                        <div className="macro-grid">
                            <MacroCard
                                label="Protein"
                                value={calorieTargets?.protein_g}
                                unit="g"
                                className="protein"
                                delay={0}
                            />

                            <MacroCard
                                label="Carbohydrates"
                                value={calorieTargets?.carbohydrates_g}
                                unit="g"
                                className="carbs"
                                delay={90}
                            />

                            <MacroCard
                                label="Fats"
                                value={calorieTargets?.fat_g}
                                unit="g"
                                className="fats"
                                delay={180}
                            />
                        </div>
                    </div>

                    {/* MEAL PLAN */}
                    <div className="diet-meal-section">
                        <div className="diet-section-heading scroll-reveal">
                            <div>
                                <span className="diet-tag">
                                    AI FOOD OPTIMIZATION
                                </span>
                                <h2>Your Daily Meal Plan</h2>
                                <p>
                                    Personalized food combinations with
                                    calculated serving sizes.
                                </p>
                            </div>
                        </div>

                        <div className="meal-grid">
                            {[
                                ["Breakfast", "breakfast"],
                                ["Lunch", "lunch"],
                                ["Snacks", "snack"],
                                ["Dinner", "dinner"],
                            ].map(([label, key], index) => (
                                <MealCard
                                    key={key}
                                    mealName={label}
                                    meal={generatedPlan?.meals?.[key]}
                                    delay={index * 100}
                                />
                            ))}
                        </div>
                    </div>

                    {/* DAILY TOTAL */}
                    <div className="daily-nutrition-card scroll-reveal">
                        <div>
                            <span className="diet-tag">DAILY SUMMARY</span>
                            <h2>Total Daily Nutrition</h2>
                        </div>

                        <div className="daily-total-grid">
                            {[
                                ["Calories", "calories", "kcal"],
                                ["Protein", "protein", "g"],
                                ["Carbohydrates", "carbohydrates", "g"],
                                ["Fat", "fat", "g"],
                                ["Fibre", "fibre", "g"],
                                ["Sodium", "sodium", "mg"],
                            ].map(([label, key, unit]) => (
                                <div className="daily-total-item" key={key}>
                                    <span>{label}</span>
                                    <strong>
                                        {formatNumber(
                                            generatedPlan?.daily_nutrition?.[key]
                                        )}{" "}
                                        {unit}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RECOMMENDATIONS */}
                    {nutrition.recommendations && (
                        <div className="diet-recommendations scroll-reveal">
                            <span className="diet-tag">
                                PERSONALIZED GUIDANCE
                            </span>
                            <h2>Nutrition Recommendations</h2>
                            <p>{nutrition.recommendations.goal_message}</p>

                            <ul>
                                {nutrition.recommendations.health_tips?.map(
                                    (tip, index) => (
                                        <li key={index}>{tip}</li>
                                    )
                                )}
                            </ul>
                        </div>
                    )}

                    <p className="diet-disclaimer scroll-reveal">
                        {mealPlan.disclaimer ||
                            nutrition.disclaimer ||
                            "Nutrition estimates are educational and are not medical advice."}
                    </p>
                </section>
            )}
        </div>
    );
};

export default DietPlanner;
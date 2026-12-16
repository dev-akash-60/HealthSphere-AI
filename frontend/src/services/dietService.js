
import api from "./api";

export const calculateNutrition = async (profile) => {
    const response = await api.post("/api/diet/calculate", profile);
    return response.data;
};

export const generateDietPlan = async (profile) => {
    const response = await api.post("/api/diet/generate-plan", profile);
    return response.data;
};

export const getAvailableFoods = async () => {
    const response = await api.get("/api/diet/foods");
    return response.data;
};

export const checkDietPlannerHealth = async () => {
    const response = await api.get("/api/diet/health");
    return response.data;
};

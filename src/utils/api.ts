// apiClient.ts
import axios from "axios";
import { API_URL } from "../config";
import { useAuthStore } from "../stores/useAuthStore";

export const apiClient = axios.create({
    baseURL: API_URL,
});

// Response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const authStore = useAuthStore.getState();

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            await authStore.signOut();
        }

        return Promise.reject(error);
    },
);

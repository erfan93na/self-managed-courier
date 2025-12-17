// apiClient.ts
import axios from "axios";
import { API_URL } from "../config";
import { useAuthStore } from "../stores/useAuthStore";

export const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 10000, // auto fail after 6s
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

        // Handle request timeout
        if (error.code === "ECONNABORTED" && error.message.includes("timeout")) {
            await authStore.signOut();
        }

        return Promise.reject(error);
    },
);

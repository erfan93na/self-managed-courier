import { client } from "@/openapi/client.gen";
import { useAuthStore } from "@/src/stores/useAuthStore";
import { Stack } from "expo-router";
import { useEffect } from "react";
import ToastManager from "toastify-react-native";
import SplashScreen from "../components/SplashScreen/SplashScreen";
import { API_URL } from "../config";
import { apiClient } from "../utils/api";
import { WebLayout } from "../components/WebLayout";

client.setConfig({
    axios: apiClient,
    throwOnError: true,
    baseURL: API_URL,
});

export default function RootLayout() {
    const { session, checkStoredTokens, isChecking } = useAuthStore();

    useEffect(() => {
        checkStoredTokens();
    }, []);

    if (isChecking) return <SplashScreen />;

    return (
        <WebLayout>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Protected guard={Boolean(session)}>
                    <Stack.Screen name="(app)" />
                </Stack.Protected>

                <Stack.Protected guard={!session}>
                    <Stack.Screen name="(auth)/login" />
                </Stack.Protected>
            </Stack>
            <ToastManager />
        </WebLayout>
    );
}

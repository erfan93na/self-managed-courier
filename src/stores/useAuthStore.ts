import { client } from "@/openapi/client.gen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { useLogoutEventStore } from "./useLogoutEventStore";
import {
    authenticationLogin,
    AuthenticationLoginError,
    BodyAuthenticationLogin,
    TokenSchema,
} from "@/openapi";

export interface AuthStoreState {
    session: TokenSchema | null;
    isLoading: boolean;
    isChecking: boolean;
    error: string | undefined;
    signIn: (credentials: BodyAuthenticationLogin) => Promise<void>;
    signOut: () => Promise<void>;
    checkStoredTokens: () => Promise<void>;
}
export const useAuthStore = create<AuthStoreState>((set) => ({
    session: null,
    isLoading: false,
    isChecking: true,
    error: undefined,

    signIn: async (credentials: BodyAuthenticationLogin) => {
        set({ isLoading: true, error: undefined });
        try {
            const { data } = await authenticationLogin({
                body: credentials,
            });
            if (!data?.access_token || !data.refresh_token) {
                throw new Error("Invalid login response");
            }
            await AsyncStorage.setItem("access_token", data.access_token);
            await AsyncStorage.setItem("refresh_token", data.refresh_token);
            set({
                session: {
                    access_token: data.access_token,
                    refresh_token: data.refresh_token,
                },
            });
            client.setConfig({
                headers: { Authorization: `Bearer ${data.access_token}` },
            });
        } catch (err) {
            console.log("Login error:", err);
            const apiError = err as AuthenticationLoginError;
            set({ error: apiError.detail?.[0]?.msg || "Login failed" });
        } finally {
            set({ isLoading: false });
        }
    },

    signOut: async () => {
        set({ isLoading: true });
        await AsyncStorage.removeItem("access_token");
        await AsyncStorage.removeItem("refresh_token");
        set({ session: null, isLoading: false });
        useLogoutEventStore.getState().triggerLogout();
    },

    checkStoredTokens: async () => {
        try {
            const access_token = await AsyncStorage.getItem("access_token");
            const refresh_token = await AsyncStorage.getItem("refresh_token");

            if (access_token && refresh_token) {
                set({ session: { access_token, refresh_token } });
                client.setConfig({
                    headers: { Authorization: `Bearer ${access_token}` },
                });
            }
        } catch (err) {
            console.log("Error checking stored tokens:", err);
        } finally {
            set({ isChecking: false });
        }
    },
}));

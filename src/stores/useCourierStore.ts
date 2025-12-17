// stores/useCourierStore.ts
import {
    courierGetRelatedShifts,
    courierGetSettings,
    CourierSettings,
    CourierShowShift,
    UserInfoWithAvatar,
    userUserDetails,
    v2TimezoneGetUserTimezone,
    CourierProfile,
    courierGetProfile,
} from "@/openapi";
import { create } from "zustand";
import { useLogoutEventStore } from "./useLogoutEventStore";

// ---- Types ----
export interface CourierStoreState {
    info?: UserInfoWithAvatar;
    profile?: CourierProfile;
    shifts: CourierShowShift[];
    settings?: CourierSettings;
    timezone?: string;
    loading: boolean;
    error?: string;

    fetchCourierDetails: () => Promise<void>;
    fetchCourierProfile: () => Promise<void>;
    fetchShifts: () => Promise<void>;
    fetchSettings: () => Promise<void>;
    fetchTimezone: () => Promise<void>;
    clear: () => void;
}

// ---- Store ----
export const useCourierStore = create<CourierStoreState>((set) => ({
    info: undefined,
    profile: undefined,
    shifts: [],
    settings: undefined,
    loading: false,
    error: undefined,
    timezone: undefined,

    fetchCourierDetails: async () => {
        set({ loading: true });
        try {
            const { data } = await userUserDetails();
            set({ info: data, loading: false });
        } catch {
            set({
                error: "Failed to fetch courier details",
                loading: false,
            });
        }
    },

    fetchCourierProfile: async () => {
        set({ loading: true });
        try {
            const { data } = await courierGetProfile();
            set({ profile: data, loading: false });
        } catch {
            set({
                error: "Failed to fetch courier profile",
                loading: false,
            });
        }
    },

    fetchShifts: async () => {
        set({ loading: true });
        try {
            const { data } = await courierGetRelatedShifts();
            set({ shifts: data, loading: false });
        } catch {
            set({
                error: "Failed to fetch shifts",
                loading: false,
            });
        }
    },

    fetchSettings: async () => {
        set({ loading: true });
        try {
            const { data } = await courierGetSettings();
            set({ settings: data, loading: false });
        } catch {
            set({
                error: "Failed to fetch settings",
                loading: false,
            });
        }
    },

    fetchTimezone: async () => {
        try {
            const resp = await v2TimezoneGetUserTimezone();
            set({ timezone: resp.data?.timezone });
        } catch {}
    },

    clear: () => {
        set({
            info: undefined,
            profile: undefined,
            shifts: [],
            settings: undefined,
            loading: false,
            error: undefined,
        });
    },
}));

// ---- Clear store on logout ----
useLogoutEventStore.subscribe((state, prev) => {
    if (state.logoutCount > prev.logoutCount) {
        useCourierStore.getState().clear();
    }
});

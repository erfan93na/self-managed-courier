import { create } from "zustand";

type LogoutEventState = {
    logoutCount: number;
    triggerLogout: () => void;
};

export const useLogoutEventStore = create<LogoutEventState>((set) => ({
    logoutCount: 0,
    triggerLogout: () => set((s) => ({ logoutCount: s.logoutCount + 1 })),
}));

// LocationProvider.tsx
import * as Location from "expo-location";
import { createContext, useEffect, useState } from "react";

export const LocationContext = createContext<{
    coords: { latitude: number; longitude: number } | null;
    granted: boolean | null;
}>({ coords: null, granted: null });

export function LocationProvider({ children }: { children: React.ReactNode }) {
    const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
    const [granted, setGranted] = useState<boolean | null>(null);

    useEffect(() => {
        let sub: Location.LocationSubscription | null = null;
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            setGranted(status === "granted");
            if (status !== "granted") return;

            const pos = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });

            sub = await Location.watchPositionAsync(
                { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
                (p) => setCoords({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
            );
        })();

        return () => sub?.remove();
    }, []);

    return (
        <LocationContext.Provider value={{ coords, granted }}>{children}</LocationContext.Provider>
    );
}

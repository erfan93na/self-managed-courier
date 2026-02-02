// hooks/useLocation.ts
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

export function useLocation(onChange?: (coords: { latitude: number; longitude: number }) => void) {
    const [coords, setCoords] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);
    const [granted, setGranted] = useState<boolean | null>(null); // null = unknown

    useEffect(() => {
        let sub: Location.LocationSubscription | null = null;

        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            const isGranted = status === "granted";
            setGranted(isGranted);

            if (!isGranted) return;

            const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            setCoords({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            });
            if (onChange)
                onChange({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });

            sub = await Location.watchPositionAsync(
                { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
                (p) => {
                    setCoords({
                        latitude: p.coords.latitude,
                        longitude: p.coords.longitude,
                    });
                    if (onChange)
                        onChange({
                            latitude: p.coords.latitude,
                            longitude: p.coords.longitude,
                        });
                },
            );
        })();

        return () => {
            if (Platform.OS !== "web") {
                sub?.remove();
            }
        };
    }, []);

    return { coords, granted };
}

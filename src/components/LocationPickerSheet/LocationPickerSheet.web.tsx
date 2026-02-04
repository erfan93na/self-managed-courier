import React, { forwardRef, useEffect, useState } from "react";
import Map, { Marker } from "react-map-gl";
import Lottie from "lottie-react";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { Button } from "../ui-inputs";
import myLocationAnimation from "@/src/assets/myLocation.json";
import { MapboxAccessToken } from "@/src/config";
import { Dimensions } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { LoadingOverlay } from "../LoadingOverlay";
import { useLocation } from "@/src/hooks/useLocation";

type Props = {
    initialCoordinate?: [number, number];
    onConfirm: (lat: number, lon: number) => void;
};

const LocationPickerSheet = forwardRef<BottomSheetRef, Props>(function LocationPickerSheet(
    { initialCoordinate, onConfirm },
    ref,
) {
    const [selected, setSelected] = useState<[number, number] | null>(initialCoordinate ?? null);

    const { coords: userCoords, granted } = useLocation();
    const userLocation =
        userCoords?.latitude && userCoords?.longitude
            ? [userCoords.longitude, userCoords.latitude]
            : undefined;

    // Update selected and map center when initialCoordinate changes
    useEffect(() => {
        if (initialCoordinate) {
            setSelected(initialCoordinate);
        }
    }, [initialCoordinate]);

    return (
        <CustomBottomSheet
            ref={ref}
            containerStyle={{
                borderTopRightRadius: 50,
                borderTopLeftRadius: 50,
                overflow: "hidden",
                height: Dimensions.get("screen").height * 0.7,
            }}
        >
            <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
                {granted === null ? (
                    <LoadingOverlay />
                ) : (
                    <Map
                        initialViewState={{
                            latitude: userLocation?.[1],
                            longitude: userLocation?.[0],
                            zoom: 14,
                        }}
                        {...(selected
                            ? {
                                  latitude: selected?.[1],
                                  longitude: selected?.[0],
                              }
                            : userLocation
                              ? {
                                    latitude: userLocation?.[1],
                                    longitude: userLocation?.[0],
                                }
                              : {})}
                        onMove={(evt) =>
                            setSelected([evt.viewState.longitude, evt.viewState.latitude])
                        }
                        style={{ flex: 1 }}
                        mapStyle="mapbox://styles/mapbox/light-v11"
                        mapboxAccessToken={MapboxAccessToken}
                        onClick={(e) => {
                            const { lng, lat } = e.lngLat;
                            setSelected([lng, lat]);
                        }}
                    >
                        {userLocation && (
                            <Marker longitude={userLocation[0]} latitude={userLocation[1]}>
                                <div style={{ width: 50, height: 50 }}>
                                    <Lottie animationData={myLocationAnimation} loop autoPlay />
                                </div>
                            </Marker>
                        )}

                        {selected && (
                            <Marker longitude={selected[0]} latitude={selected[1]}>
                                <MaterialIcons name="person-pin-circle" size={36} color="#1E88E5" />
                            </Marker>
                        )}
                    </Map>
                )}

                <div style={{ padding: 20, backgroundColor: "white" }}>
                    <Button
                        title="Confirm Location"
                        onPress={() => {
                            if (!selected) return;
                            onConfirm(selected[1], selected[0]);
                        }}
                    />
                </div>
            </div>
        </CustomBottomSheet>
    );
});

export default LocationPickerSheet;

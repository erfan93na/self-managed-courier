import Mapbox from "@rnmapbox/maps";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { View, Dimensions } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { Button } from "../ui-inputs";
import LottieView from "lottie-react-native";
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
    const { coords: userCoords } = useLocation();
    const userLocation =
        userCoords?.latitude && userCoords?.longitude
            ? [userCoords.longitude, userCoords.latitude]
            : undefined;
    const animationRef = useRef(null);
    const cameraRef = useRef<Mapbox.Camera>(null);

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
            <View style={{ flex: 1 }}>
                <Mapbox.MapView
                    scaleBarEnabled={false}
                    style={{ flex: 1 }}
                    onPress={(e) => {
                        const [lon, lat] = (e.geometry as any).coordinates;
                        setSelected([lon, lat]);
                    }}
                >
                    <Mapbox.Camera
                        ref={cameraRef}
                        zoomLevel={14}
                        centerCoordinate={selected ?? userLocation}
                    />
                    {userLocation && (
                        <Mapbox.PointAnnotation id="user-location" coordinate={userLocation}>
                            <LottieView
                                source={require("@/src/assets/myLocation.json")}
                                autoPlay
                                loop
                                ref={animationRef}
                                style={{ width: 100, height: 100 }}
                            />
                        </Mapbox.PointAnnotation>
                    )}
                    {selected && (
                        <Mapbox.PointAnnotation id="selected" coordinate={selected}>
                            <MaterialIcons name="person-pin-circle" size={36} color="#1E88E5" />
                        </Mapbox.PointAnnotation>
                    )}
                </Mapbox.MapView>
                <View style={{ padding: 20, backgroundColor: "white" }}>
                    <Button
                        title="Confirm Location"
                        onPress={() => {
                            if (!selected) return;
                            onConfirm(selected[1], selected[0]);
                        }}
                    ></Button>
                </View>
            </View>
        </CustomBottomSheet>
    );
});

export default LocationPickerSheet;

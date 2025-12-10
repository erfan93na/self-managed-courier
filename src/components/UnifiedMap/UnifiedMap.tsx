import { MapboxAccessToken } from "@/src/config";
import { lightTheme } from "@/src/utils/theme";
import Mapbox from "@rnmapbox/maps";
import LottieView from "lottie-react-native";
import React, { useRef } from "react";
import { UnifiedMapProps } from "./types";

Mapbox.setAccessToken(MapboxAccessToken);

export default function UnifiedMap(props: UnifiedMapProps) {
    const {
        userCoordinates,
        hubLocation,
        coordinatesToHub,
        route,
        nextRoute,
        routeList,
        coordinatesToDel,
        zoomLevel,
        onSelectMarker,
    } = props;

    const animationRef = useRef(null);

    return (
        <Mapbox.MapView
            style={{ flex: 1 }}
            logoEnabled={false}
            attributionEnabled={false}
            scaleBarEnabled={false}
        >
            {/* Camera */}
            <Mapbox.Camera zoomLevel={zoomLevel} centerCoordinate={userCoordinates} />

            {/* User location marker */}
            <Mapbox.MarkerView coordinate={userCoordinates}>
                <LottieView
                    source={require("@/src/assets/myLocation.json")}
                    autoPlay
                    loop
                    ref={animationRef}
                    style={{ width: 100, height: 100 }}
                />
            </Mapbox.MarkerView>

            {/* Hub */}
            {hubLocation && (
                <Mapbox.PointAnnotation
                    id="hub"
                    coordinate={hubLocation}
                    title="Hub"
                />
            )}

            {/* Delivery markers */}
            {routeList &&
                coordinatesToDel?.map((coord, index) => (
                    <Mapbox.PointAnnotation
                        id={`del_${index}`}
                        key={index}
                        coordinate={coord}
                        onSelected={() => onSelectMarker(coord)}
                        title="Delivery"
                    />
                ))}

            {/* Line to hub */}
            {coordinatesToHub && (
                <Mapbox.ShapeSource
                    id="toHub"
                    shape={{ type: "LineString", coordinates: coordinatesToHub }}
                >
                    <Mapbox.LineLayer
                        id="lineToHub"
                        style={{ lineColor: lightTheme.theme.primary, lineWidth: 3 }}
                    />
                </Mapbox.ShapeSource>
            )}

            {/* Route polyline */}
            {Array.isArray(route) && (
                <Mapbox.ShapeSource
                    id="route"
                    shape={{ type: "LineString", coordinates: route }}
                >
                    <Mapbox.LineLayer id="routeLine" style={{ lineColor: "blue", lineWidth: 3 }} />
                </Mapbox.ShapeSource>
            )}

            {/* Next delivery polyline */}
            {nextRoute && (
                <Mapbox.ShapeSource
                    id="next"
                    shape={{ type: "LineString", coordinates: nextRoute }}
                >
                    <Mapbox.LineLayer
                        id="nextLine"
                        style={{ lineColor: "blue", lineWidth: 3 }}
                    />
                </Mapbox.ShapeSource>
            )}
        </Mapbox.MapView>
    );
}

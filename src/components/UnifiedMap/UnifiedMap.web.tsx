import myLocationAnimation from "@/src/assets/myLocation.json";
import { MapboxAccessToken } from "@/src/config";
import { lightTheme } from "@/src/utils/theme";
import Lottie from "lottie-react";
import React from "react";
import Map, { Layer, Marker, Source } from "react-map-gl";
import { UnifiedMapProps } from "./types";

export default function UnifiedMap(props: UnifiedMapProps) {
    const {
        userCoordinates,
        hubLocation,
        coordinatesToHub,
        route,
        nextRoute,
        routeList,
        coordinatesToDel,
        zoomLevel = 14,
        onSelectMarker,
    } = props;

    return (
        <Map
            initialViewState={{
                longitude: userCoordinates[0],
                latitude: userCoordinates[1],
                zoom: zoomLevel,
            }}
            style={{ width: "100%", height: "100%" }}
            mapStyle="mapbox://styles/mapbox/light-v11"
            mapboxAccessToken={MapboxAccessToken}
        >
            {/* User location marker with Lottie */}
            <Marker longitude={userCoordinates[0]} latitude={userCoordinates[1]}>
                <div style={{ width: 50, height: 50, cursor: "pointer" }}>
                    <Lottie animationData={myLocationAnimation} loop autoPlay />
                </div>
            </Marker>

            {/* Hub marker */}
            {hubLocation && (
                <Marker longitude={hubLocation[0]} latitude={hubLocation[1]}>
                    <div
                        style={{
                            backgroundColor: lightTheme.theme.primary,
                            borderRadius: "50%",
                            width: 20,
                            height: 20,
                        }}
                    />
                </Marker>
            )}

            {/* Delivery markers */}
            {routeList &&
                coordinatesToDel?.map((coord, index) => (
                    <Marker
                        key={index}
                        longitude={coord[0]}
                        latitude={coord[1]}
                        onClick={() => onSelectMarker(coord)}
                    >
                        <div
                            style={{
                                backgroundColor: "red",
                                borderRadius: "50%",
                                width: 15,
                                height: 15,
                                cursor: "pointer",
                            }}
                        />
                    </Marker>
                ))}

            {/* Line to hub */}
            {coordinatesToHub && (
                <Source
                    id="toHub"
                    type="geojson"
                    data={{
                        type: "Feature",
                        geometry: {
                            type: "LineString",
                            coordinates: coordinatesToHub,
                        },
                    }}
                >
                    <Layer
                        id="lineToHub"
                        type="line"
                        paint={{
                            "line-color": lightTheme.theme.primary,
                            "line-width": 3,
                        }}
                    />
                </Source>
            )}

            {/* Route polyline */}
            {route && (
                <Source
                    id="route"
                    type="geojson"
                    data={{
                        type: "Feature",
                        geometry: { type: "LineString", coordinates: route },
                    }}
                >
                    <Layer
                        id="routeLine"
                        type="line"
                        paint={{ "line-color": "blue", "line-width": 3 }}
                    />
                </Source>
            )}

            {/* Next delivery polyline */}
            {nextRoute && (
                <Source
                    id="next"
                    type="geojson"
                    data={{
                        type: "Feature",
                        geometry: {
                            type: "LineString",
                            coordinates: nextRoute,
                        },
                    }}
                >
                    <Layer
                        id="nextLine"
                        type="line"
                        paint={{ "line-color": "blue", "line-width": 3 }}
                    />
                </Source>
            )}
        </Map>
    );
}

import Mapbox, { Logger } from "@rnmapbox/maps";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Linking, StyleSheet, Text, useColorScheme, View } from "react-native";

import { useCourierStore } from "@/src/stores/useCourierStore";

import HeaderTab from "@/src/components/HeaderTab";
import DirectionToHub, { DirectionToHubRef } from "@/src/components/home-modals/directionToHub";
import ScanLoadingParcel, {
    ScanLoadingParcelRef,
} from "@/src/components/home-modals/scanLoadingParcel";
import StartLoading, { StartLoadingRef } from "@/src/components/home-modals/startLoading";
import StartRoute, { StartRouteRef } from "@/src/components/home-modals/startRoute";

import {
    courierGetOrderDetails,
    courierGetRoutesEndpoint,
    CourierRoutesOutput,
    courierSendGpsData,
    OrdersOutput,
} from "@/openapi";
import ArrivedAtDelivery, {
    ArrivedAtDeliveryRef,
} from "@/src/components/home-modals/arrivedAtDelivery";
import DeliveryStatus, { DeliveryStatusRef } from "@/src/components/home-modals/deliveryStatus";
import NextDelivery, { NextDeliveryRef } from "@/src/components/home-modals/nextDelivery";
import RouteComplete, { RouteCompleteRef } from "@/src/components/home-modals/routeComplete";
import ScanParcel, { ScanParcelRef } from "@/src/components/home-modals/scanParcel";
import LoadingBar from "@/src/components/LoadingBar/LoadingBar";
import { LoadingOverlay } from "@/src/components/LoadingOverlay";
import UnifiedMap from "@/src/components/UnifiedMap/UnifiedMap";
import { MapboxAccessToken } from "@/src/config";
import { lightTheme } from "@/src/utils/theme";
import { useNavigation } from "expo-router";
import { useLocation } from "@/src/hooks/useLocation";
import ReturnToHub, { ReturnToHubRef } from "@/src/components/home-modals/returnToHub";

Mapbox.setAccessToken(MapboxAccessToken);

const HomeScreen = () => {
    const isDarkMode = useColorScheme() === "dark";
    const [routeData, setRouteData] = useState<CourierRoutesOutput>();
    const [route, setRoute] = useState(false);
    const [nextRoute, setNextRoute] = useState(false);
    const [routeList, setRouteList] = useState();
    const [coordinatesToHub, setCoordinatesToHub] = useState([]);
    const [hubLocation, setHubLocation] = useState(null);
    const [coordinatesToDel, setCoordinatesToDel] = useState(null);
    const [state, setState] = useState(null);
    const [orderDetails, setOrderDetails] = useState<OrdersOutput | null>(null);
    const [markerOrderIds, setMarkerOrderIds] = useState<number[] | null>(null);
    const [gpsSendInterval, setGpsSendInterval] = useState();
    const { granted, coords } = useLocation();
    const userCoordinates = useMemo(
        () => (coords ? [coords?.longitude, coords?.latitude] : undefined),
        [coords],
    );
    const routeStartedRef = useRef(false);
    const fetchRouteTimeoutRef = useRef(null);
    const fetchRouteErrorTimeoutRef = useRef(null);
    const { info: userDetails, settings } = useCourierStore();
    // Search route
    // Scheduled
    // StartLoading
    // Start Route
    // Arrived at Delivery
    // Scan Parcel
    // Barcode Scan
    // Delivery status
    // Next delivery

    // const ConvertedArray = OriginalArray.map(subarray => [subarray[1], subarray[0]]);
    const actionSheetDirectionRef = useRef<DirectionToHubRef>(null);
    const actionSheetStartLoadingRef = useRef<StartLoadingRef>(null);
    const actionSheetStartParcelLoadingRef = useRef<ScanLoadingParcelRef>(null);
    const actionSheetStartRouteRef = useRef<StartRouteRef>(null);
    const actionSheetStartDeliveryRef = useRef<ArrivedAtDeliveryRef>(null);
    const actionSheetBarcodeReaderRef = useRef<ScanParcelRef>(null);
    const actionSheetDeliveredUndeliveredRef = useRef<DeliveryStatusRef>(null);
    const actionSheetNextDeliveryRef = useRef<NextDeliveryRef>(null);
    const actionSheetRouteComplete = useRef<RouteCompleteRef>(null);
    const actionSheetReturnToHubRef = useRef<ReturnToHubRef>(null);
    const animationRef = useRef(undefined);

    // Clear all pending route fetch timeouts
    const clearRouteFetchTimeouts = () => {
        if (fetchRouteTimeoutRef.current) {
            clearTimeout(fetchRouteTimeoutRef.current);
            fetchRouteTimeoutRef.current = null;
        }
        if (fetchRouteErrorTimeoutRef.current) {
            clearTimeout(fetchRouteErrorTimeoutRef.current);
            fetchRouteErrorTimeoutRef.current = null;
        }
    };

    // edit mapbox logging messages
    Logger.setLogCallback((log) => {
        const { message } = log;

        // expected warnings - see https://github.com/mapbox/mapbox-gl-native/issues/15341#issuecomment-522889062
        if (
            message.match("Request failed due to a permanent error: Canceled") ||
            message.match("Request failed due to a permanent error: Socket Closed")
        ) {
            return true;
        }
        return false;
    });

    const onToggleArrivedAtHub = (visible = true) => {
        if (visible) {
            setState("StartLoading");
            actionSheetStartLoadingRef.current?.open();
        } else {
            actionSheetStartLoadingRef.current?.close();
        }
    };

    const onToggleStartParcelLoading = (visible = true) => {
        if (visible) {
            setState("StartLoadingParcel");
            actionSheetStartParcelLoadingRef.current?.open();
        } else {
            actionSheetStartParcelLoadingRef.current?.close();
        }
    };
    const onToggleRouteComplete = (visible = true) => {
        if (visible) {
            actionSheetRouteComplete.current?.open();
        } else {
            actionSheetRouteComplete.current?.close();
        }
    };
    const onToggleNextDelivery = (visible = true) => {
        if (visible) {
            actionSheetNextDeliveryRef.current?.open();
        } else {
            actionSheetNextDeliveryRef.current.close();
        }
    };
    const onToggleDeliveredUndelivered = (visible = true) => {
        if (visible) {
            actionSheetDeliveredUndeliveredRef.current?.open();
        } else {
            actionSheetDeliveredUndeliveredRef.current?.close();
        }
    };
    const onToggleBarcodeReader = (visible = true) => {
        if (visible) {
            actionSheetBarcodeReaderRef.current?.open();
        } else {
            actionSheetBarcodeReaderRef.current?.close();
        }
    };
    const onToggleRouteAssigned = (visible = true) => {
        if (visible) {
            setState("Scheduled");

            actionSheetDirectionRef.current?.open();
        } else actionSheetDirectionRef.current?.close();
    };
    const onToggleDelivery = (visible = true) => {
        if (visible) actionSheetStartDeliveryRef.current?.open();
        else {
            actionSheetStartDeliveryRef.current?.close();
        }
    };
    const onToggleStartRoute = (visible = true) => {
        if (visible) {
            actionSheetStartRouteRef.current?.open();
        } else actionSheetStartRouteRef.current?.close();
    };
    const onToggleReturnToHub = (visible = true) => {
        if (visible) {
            actionSheetReturnToHubRef.current?.open();
        } else {
            actionSheetReturnToHubRef.current?.close();
        }
    };
    useEffect(() => {
        animationRef.current?.play();
        fetchRoute();

        // Cleanup: clear all timeouts on unmount
        return () => {
            clearRouteFetchTimeouts();
        };
    }, []);

    useEffect(() => {
        const interval = setInterval(
            () => {
                // getLocation();
                sendGpsData(userCoordinates[0], userCoordinates[1]);
            },
            gpsSendInterval ? gpsSendInterval * 1000 : 60000,
        );
        return () => clearInterval(interval);
    }, [userCoordinates, routeData]);

    useEffect(() => {
        console.log(routeData);

        if (routeData?.hub) {
            const newHubLocation = [routeData.hub.lon, routeData.hub.lat];
            if (
                !hubLocation ||
                hubLocation[0] !== newHubLocation[0] ||
                hubLocation[1] !== newHubLocation[1]
            ) {
                setHubLocation(newHubLocation);
            }
            // Only update state if it's different from current state to avoid unnecessary re-renders
            if (state !== routeData.route_status) {
                setState(routeData.route_status);
            }
            setCoordinatesToDel(routeData.markers);
        } else {
            setState("Search route");
            routeStartedRef.current = false;
            // Clear any existing timeout before setting a new one
            if (fetchRouteTimeoutRef.current) {
                clearTimeout(fetchRouteTimeoutRef.current);
            }
            // Store timeout reference so it can be cleared
            fetchRouteTimeoutRef.current = setTimeout(() => {
                console.log("fetched effect!");
                fetchRouteTimeoutRef.current = null;
                fetchRoute();
            }, 10000);
        }

        // Cleanup: clear timeout when component unmounts or routeData changes
        return () => {
            if (fetchRouteTimeoutRef.current) {
                clearTimeout(fetchRouteTimeoutRef.current);
                fetchRouteTimeoutRef.current = null;
            }
        };
    }, [routeData]);

    useEffect(() => {
        console.log(userCoordinates, hubLocation);
        if (userCoordinates && hubLocation) {
            setCoordinatesToHub([userCoordinates, [...hubLocation]]);
            console.log("NNN", coordinatesToHub);
            switch (state) {
                case "Scheduled":
                    onToggleRouteAssigned(true);
                    routeStartedRef.current = false;
                    break;
                case "ArrivedAtHub":
                    onToggleArrivedAtHub(true);
                    routeStartedRef.current = false;
                    break;
                case "StartLoading":
                    if (routeData.remaining_parcel_to_load == 0) {
                        onToggleStartRoute(true);
                    } else if (routeData.remaining_parcel_to_load == routeData.number_of_missions) {
                        onToggleArrivedAtHub(true);
                    } else {
                        onToggleStartParcelLoading(true);
                    }
                    routeStartedRef.current = false;
                    break;
                case "Ongoing":
                    // Only show StartRoute modal if route hasn't been started yet
                    if (!routeStartedRef.current && !routeList) {
                        onToggleStartRoute(true);
                    }
                    break;
                case "Done":
                    onToggleStartRoute(false);
                    routeStartedRef.current = false;
                    break;
            }
        }
    }, [userCoordinates, hubLocation, state]);

    const fetchRoute = async () => {
        // Clear any pending timeouts when manually fetching
        clearRouteFetchTimeouts();

        console.log("Fetching route");
        setState("Search route");
        try {
            //   const res = await getDriverRoutes();
            const res = await courierGetRoutesEndpoint();
            console.log("RRRRR", res);
            if (res.status === 200) {
                setRouteData(res.data ?? null);
                if (res.data?.hub) {
                    setState(null);
                    console.log("-----------------------------------------------", res.data);
                    setMarkerOrderIds(res.data.marker_order_ids);
                }
            }
        } catch (e) {
            // Store timeout reference so it can be cleared
            fetchRouteErrorTimeoutRef.current = setTimeout(() => {
                console.log("fetched error");
                fetchRouteErrorTimeoutRef.current = null;
                fetchRoute();
            }, 30000);
            console.log("fetchRouteError:", e);
        }
    };

    const fetchOrderDetails = async (id) => {
        console.log("Fetching Order", id);
        try {
            const res = await courierGetOrderDetails({
                query: { order_id: id },
            });
            if (res.status === 200) {
                console.log("fetchOrderDetailsLog", res.data);
                setOrderDetails(res.data);
            }
        } catch (e) {
            console.log("fetchRouteError:", e);
        }
    };

    const sendGpsData = async (lat, long) => {
        const gps_data = {
            location: {
                latitude: lat,
                longitude: long,
            },
        };
        if (routeData && routeData.route_id) {
            gps_data.route_id = routeData.route_id;
        }

        try {
            courierSendGpsData({ body: gps_data });
        } catch (e) {
            console.log("fetchRouteError:", e);
        }
    };

    useEffect(() => {
        if (settings?.data?.gps_send_interval_seconds) {
            console.log(settings?.data?.gps_send_interval_seconds);
            setGpsSendInterval(settings.data.gps_send_interval_seconds);
        }
    }, [settings]);

    const nextDelivery = async () => {
        console.log("nextDelivery");
        setRoute(false);
        if (markerOrderIds.length > 1) {
            console.log("DDDDDDDDDD", route);
            await fetchOrderDetails(markerOrderIds[1]);
            await fetchRoute();
            onToggleNextDelivery(false);
            onToggleDelivery(true);
            onToggleRouteAssigned(false);
            setRouteList(true);
            setNextRoute(coordinatesToDel);
            setState("Next delivery");
        } else {
            await fetchRoute();
            onToggleNextDelivery(false);
            // onToggleRouteAssigned(true);
            setOrderDetails("");
        }
    };

    const selectMarker = (coord) => {
        console.log("SelectedMarker", coord);
        const url = `geo:${coord[1]},${coord[0]}`;
        Linking.openURL(url);
    };
    const navigation = useNavigation();
    return (
        <View style={{ flex: 1 }}>
            <StatusBar style={isDarkMode ? "dark" : "dark"} backgroundColor="transparent" />
            {/* <Pressable style={{position:'absolute',top:250,right:60,zIndex:10000}}   onPress={()=>{
        actionSheetDirectionRef.current?.close();
        actionSheetStartLoadingRef.current?.close();
        actionSheetStartParcelLoadingRef.current?.close()
        actionSheetStartRouteRef.current?.close()
        actionSheetStartDeliveryRef.current?.close()
        actionSheetBarcodeReaderRef.current?.toggle()
        actionSheetDeliveredUndeliveredRef.current?.close()
        actionSheetNextDeliveryRef.current?.close()
        actionSheetRouteComplete.current?.close()

      }}><Text>hi</Text></Pressable>
      */}
            {!routeData?.hub && state === "Search route" && <LoadingBar onRefresh={fetchRoute} />}

            <HeaderTab
                hub={routeData?.hub ?? undefined}
                shift={routeData?.shift ?? undefined}
                userInfo={userDetails}
                onPress={navigation.openDrawer}
            />

            {granted === false ? (
                <View style={styles.noGrantedView}>
                    {" "}
                    <Text
                        style={{
                            textAlign: "center",
                            marginTop: 20,
                            color: "white",
                        }}
                    >
                        Location permission denied. Please enable location services to use the map.
                    </Text>
                </View>
            ) : userCoordinates ? (
                <UnifiedMap
                    userCoordinates={userCoordinates}
                    hubLocation={hubLocation}
                    coordinatesToHub={coordinatesToHub}
                    route={route}
                    nextRoute={nextRoute}
                    routeList={routeList}
                    coordinatesToDel={coordinatesToDel}
                    onSelectMarker={selectMarker}
                />
            ) : (
                <LoadingOverlay />
            )}

            <DirectionToHub
                ref={actionSheetDirectionRef}
                styles={styles}
                onPress={() => {
                    onToggleArrivedAtHub(true);
                    onToggleRouteAssigned(false);
                    // setUserCoordinates(hubLocation);
                }}
                data={routeData}
                hubLocation={hubLocation}
            />

            <StartLoading
                ref={actionSheetStartLoadingRef}
                styles={styles}
                data={routeData}
                onPress={() => {
                    onToggleStartParcelLoading(true);
                    onToggleArrivedAtHub(false);
                }}
            />

            <ScanLoadingParcel
                ref={actionSheetStartParcelLoadingRef}
                styles={styles}
                data={routeData}
                parcelCount={routeData?.remaining_parcel_to_load}
                onPress={() => {
                    onToggleStartRoute(true);
                    onToggleStartParcelLoading(false);
                }}
            />

            <StartRoute
                ref={actionSheetStartRouteRef}
                styles={styles}
                data={routeData}
                orderId={markerOrderIds && markerOrderIds[0]}
                onPress={() => {
                    fetchOrderDetails(markerOrderIds[0]);
                    setRouteList(true);
                    routeStartedRef.current = true;
                    onToggleStartRoute(false);
                    setRoute([hubLocation, ...coordinatesToDel]);
                    onToggleDelivery(true);
                }}
            />

            <ArrivedAtDelivery
                ref={actionSheetStartDeliveryRef}
                styles={styles}
                routeData={routeData}
                orderDetails={orderDetails}
                onPress={() => {
                    onToggleDelivery(false);
                    onToggleBarcodeReader(true);
                    // setArrivedDelivery(orderDetails.id);
                    // setUserCoordinates([orderDetails.lon, orderDetails.lat]);
                }}
            />
            <ScanParcel
                ref={actionSheetBarcodeReaderRef}
                styles={styles}
                routeData={routeData}
                orderDetails={orderDetails}
                onPress={() => {
                    onToggleBarcodeReader(false);
                    onToggleDeliveredUndelivered(true);
                }}
            />
            <DeliveryStatus
                ref={actionSheetDeliveredUndeliveredRef}
                styles={styles}
                routeData={routeData}
                orderDetails={orderDetails}
                onPress={() => {
                    onToggleDeliveredUndelivered(false);
                    if (markerOrderIds.length > 1) {
                        onToggleNextDelivery(true);
                    } else {
                        if (false) {
                            onToggleReturnToHub(true);
                        } else {
                            onToggleRouteComplete(true);
                        }
                    }
                }}
            />

            <NextDelivery
                ref={actionSheetNextDeliveryRef}
                orderId={markerOrderIds && markerOrderIds[1]}
                styles={styles}
                routeData={routeData}
                orderDetails={orderDetails}
                onPress={() => {
                    nextDelivery();
                }}
            />
            <ReturnToHub
                ref={actionSheetReturnToHubRef}
                styles={styles}
                data={routeData}
                hubLocation={hubLocation}
                onPress={() => {
                    onToggleReturnToHub(false);
                    onToggleRouteComplete(true);
                }}
            />
            <RouteComplete
                ref={actionSheetRouteComplete}
                styles={styles}
                routeData={routeData}
                onPress={() => {
                    onToggleRouteComplete(false);
                    setRoute(false);
                }}
            />
        </View>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    text: {
        width: "90%",
        justifyContent: "center",
        alignSelf: "center",
        marginTop: 15,
        color: "black",
        textAlign: "center",
        marginBottom: 20,
    },
    actionSheet: {
        borderTopRightRadius: 50,
        borderTopLeftRadius: 50,
        paddingVertical: 20,
    },
    actionSheetCode: {
        borderTopRightRadius: 50,
        borderTopLeftRadius: 50,
        paddingVertical: 20,
        overflow: "hidden",
    },
    actionSheetSmartWrap: {
        alignItems: "center",
        marginTop: 20,
    },
    hubActionSheet: {
        backgroundColor: lightTheme.theme.secondary,
        borderTopRightRadius: 50,
        borderTopLeftRadius: 50,
        borderBottomRightRadius: 40,
        height: 320,
    },
    actionSheetHeader: {
        justifyContent: "space-between",
        alignSelf: "center",
        width: "80%",
        top: 17,
        flexDirection: "row",
        alignItems: "center",
    },
    actionSheetHeaderTitle: {
        color: "white",
        fontWeight: "bold",
        fontSize: 17,
        width: 195,
        overflow: "hidden",
    },
    actionSheetHeaderButton: {
        backgroundColor: lightTheme.theme.primary,
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center",
    },
    actionSheetWrap: {
        backgroundColor: "white",
        borderRadius: 50,
        width: "100%",
        height: 700,
        top: 35,
        alignItems: "center",
        alignSelf: "center",
        paddingVertical: 20,
    },
    actionSheetImage: {
        width: 60,
        height: 60,
        opacity: 0.5,
    },
    noGrantedView: {
        padding: 70,
        zIndex: 10000,
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
});

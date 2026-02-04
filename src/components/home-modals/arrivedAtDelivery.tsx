import { courierSetState, OrdersOutput } from "@/openapi";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { forwardRef, useCallback } from "react";
import { ActivityIndicator, Linking, Text, TouchableOpacity, View } from "react-native";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import Button from "@/src/components/Button";
import { lightTheme } from "@/src/utils/theme";
import { useLocation } from "@/src/hooks/useLocation";

export interface ArrivedAtDeliveryRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface ArrivedAtDeliveryProps {
    styles: any;
    orderDetails: OrdersOutput;
    onPress: () => void;
    routeData: {
        route_id: string;
    };
}

// Haversine formula to calculate distance in meters
function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) *
            Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

const ArrivedAtDelivery = forwardRef<ArrivedAtDeliveryRef, ArrivedAtDeliveryProps>(
    function ArrivedAtDelivery({ styles, orderDetails, onPress, routeData }, ref) {
        const bottomSheetRef = React.useRef<BottomSheetRef>(null);
        const { coords, granted } = useLocation();

        const isLoading = !orderDetails;
        const isDelivery = orderDetails ? !orderDetails.is_return : null;

        let themeColor = lightTheme.theme.primary;
        if (isDelivery === true) themeColor = lightTheme.theme.success;
        if (isDelivery === false) themeColor = lightTheme.theme.secondary;

        const isWithin500m =
            coords && orderDetails
                ? getDistanceFromLatLonInMeters(
                      coords.latitude,
                      coords.longitude,
                      orderDetails.lat,
                      orderDetails.lon,
                  ) <= 500
                : false;

        const onClick = useCallback(async () => {
            if (!orderDetails) return;
            try {
                const res = await courierSetState({
                    body: {
                        state: "ArrivedAtDelivery",
                        route_id: +routeData.route_id,
                        order_id: +orderDetails.id,
                    },
                });
                if (res.status === 200) {
                    onPress();
                }
            } catch (e) {
                console.log(e);
            }
        }, [routeData?.route_id, orderDetails?.id, onPress]);

        const callCustomer = () => {
            const phoneNumber = orderDetails?.recipient?.phone_number;
            phoneNumber && Linking.openURL(`tel:${phoneNumber}`);
        };
        const openMap = () => {
            if (!orderDetails) return;
            const lat = orderDetails.lat;
            const lon = orderDetails.lon;
            const url = `geo:${lat},${lon}?q=${lat},${lon}`;
            Linking.openURL(url);
        };

        React.useImperativeHandle(ref, () => ({
            open: () => bottomSheetRef.current?.open(),
            close: () => bottomSheetRef.current?.close(),
            toggle: () => bottomSheetRef.current?.toggle(),
        }));

        return (
            <CustomBottomSheet
                ref={bottomSheetRef}
                containerStyle={[
                    styles.hubActionSheet,
                    {
                        height: 400,
                        backgroundColor: isLoading ? "#fff" : themeColor,
                    },
                ]}
            >
                {isLoading ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                        <ActivityIndicator color={lightTheme.theme.primary} size="large" />
                    </View>
                ) : (
                    <>
                        <View style={styles.actionSheetHeader}>
                            <View>
                                <View
                                    style={{
                                        alignSelf: "flex-start",
                                        backgroundColor: "white",
                                        borderRadius: 10,
                                        padding: 5,
                                    }}
                                >
                                    <Text style={{ color: themeColor, fontWeight: "bold" }}>
                                        {isDelivery ? "Delivery" : "Collection"}
                                    </Text>
                                </View>
                                <Text style={styles.actionSheetHeaderTitle} numberOfLines={1}>
                                    {orderDetails?.name}
                                </Text>
                                <Text style={{ color: "white" }}>
                                    tel: {orderDetails?.recipient?.phone_number}
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row" }}>
                                <TouchableOpacity
                                    style={[
                                        styles.actionSheetHeaderButton,
                                        { marginRight: 10, backgroundColor: "#00AD22" },
                                    ]}
                                    onPress={callCustomer}
                                >
                                    <Ionicons name="call-sharp" size={26} color="white" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.actionSheetHeaderButton}
                                    onPress={openMap}
                                >
                                    <MaterialCommunityIcons
                                        name="directions"
                                        size={30}
                                        color="white"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.actionSheetWrap}>
                            <Image
                                style={styles.actionSheetImage}
                                source={require("@/src/assets/arrived.png")}
                            />

                            <Text style={{ color: "#ACACAC", marginTop: 10 }}>Address</Text>
                            <Text style={[styles.text, { marginTop: 10 }]}>
                                {orderDetails?.recipient?.address || "Address not provided"}
                            </Text>

                            <Button
                                onPress={onClick}
                                width="80%"
                                text={"Arrived at Location"}
                                disabled={!isWithin500m}
                            />
                            {!isWithin500m && granted && (
                                <Text style={{ color: lightTheme.theme.error, marginTop: 8 }}>
                                    You are too far from the{" "}
                                    {isDelivery ? "delivery" : "collection"} location to mark
                                    arrival.
                                </Text>
                            )}
                        </View>
                    </>
                )}
            </CustomBottomSheet>
        );
    },
);

export default ArrivedAtDelivery;

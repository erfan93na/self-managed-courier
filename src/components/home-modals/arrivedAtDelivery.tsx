import { courierSetState } from "@/openapi";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { forwardRef, useCallback } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import Button from "@/src/components/Button";

export interface ArrivedAtDeliveryRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface ArrivedAtDeliveryProps {
    styles: any;
    orderDetails: {
        id: string;
        name: string;
        phone: string;
        lat: number;
        lon: number;
        address: string;
    };
    onPress: () => void;
    routeData: {
        route_id: string;
    };
}

const ArrivedAtDelivery = forwardRef<ArrivedAtDeliveryRef, ArrivedAtDeliveryProps>(
    function ArrivedAtDelivery({ styles, orderDetails, onPress, routeData }, ref) {
        const bottomSheetRef = React.useRef<BottomSheetRef>(null);

        const onClick = useCallback(async () => {
            try {
                const res = await courierSetState({
                    body: {
                        state: "ArrivedAtDelivery",
                        route_id: +routeData.route_id,
                        order_id: +orderDetails?.id,
                    },
                });
                if (res.status === 200) {
                    onPress();
                }
            } catch (e) {
                console.log(e);
            }
        }, [routeData?.route_id, orderDetails?.id, onPress]);

        const callCustomer = () => Linking.openURL(`tel:${orderDetails.phone}`);
        const openMap = () => {
            const lat = orderDetails.lat;
            const lon = orderDetails.lon;

            const url = `geo:${lat},${lon}?q=${lat},${lon}`;
            Linking.openURL(url);
        };

        // Expose bottom sheet methods
        React.useImperativeHandle(ref, () => ({
            open: () => bottomSheetRef.current?.open(),
            close: () => bottomSheetRef.current?.close(),
            toggle: () => bottomSheetRef.current?.toggle(),
        }));

        return (
            <CustomBottomSheet ref={bottomSheetRef} containerStyle={styles.hubActionSheet}>
                {/* Header */}
                <View style={styles.actionSheetHeader}>
                    <View>
                        <Text style={styles.actionSheetHeaderTitle} numberOfLines={1}>
                            {orderDetails?.name}
                        </Text>
                        <Text style={{ color: "white" }}>tel: {orderDetails?.phone}</Text>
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

                        <TouchableOpacity style={styles.actionSheetHeaderButton} onPress={openMap}>
                            <MaterialCommunityIcons name="directions" size={30} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Body */}
                <View style={styles.actionSheetWrap}>
                    <Image
                        style={styles.actionSheetImage}
                        source={require("@/src/assets/arrived.png")}
                    />

                    <Text style={{ color: "#ACACAC", marginTop: 10 }}>Delivery Address</Text>
                    <Text style={[styles.text, { marginTop: 0 }]}>{orderDetails?.address}</Text>

                    <Button onPress={onClick} width="80%" text="Arrived At Delivery" />
                </View>
            </CustomBottomSheet>
        );
    },
);

export default ArrivedAtDelivery;

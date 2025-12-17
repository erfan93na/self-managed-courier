import { courierSetState } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import React, { forwardRef, useCallback } from "react";
import { Image, Text, View } from "react-native";

export interface NextDeliveryRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface NextDeliveryProps {
    styles: any;
    onPress: () => void;
    orderDetails: {
        id: string;
    };
    routeData: {
        route_id: string;
    };
}

const NextDelivery = forwardRef<NextDeliveryRef, NextDeliveryProps>(function NextDelivery(
    { styles, onPress, orderDetails, routeData },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);

    const onNextDelivery = useCallback(async () => {
        try {
            const res = await courierSetState({
                body: {
                    state: "StartNextDelivery",
                    route_id: +routeData.route_id,
                    order_id: +orderDetails.id,
                },
            });
            if (res.status === 200) {
                console.log("StartNextDelivery:", res.data);
                onPress();
            }
        } catch (e) {
            console.log("startNextDeliveryError:", e);
        }
    }, [routeData?.route_id, orderDetails?.id, onPress]);

    // Expose open/close/toggle
    React.useImperativeHandle(ref, () => ({
        open: () => bottomSheetRef.current?.open(),
        close: () => bottomSheetRef.current?.close(),
        toggle: () => bottomSheetRef.current?.toggle(),
    }));

    return (
        <CustomBottomSheet
            ref={bottomSheetRef}
            containerStyle={{
                borderTopLeftRadius: 50,
                borderTopRightRadius: 50,
                overflow: "hidden",
                backgroundColor: "white",
                paddingVertical: 20,
            }}
        >
            <View style={styles.actionSheetSmartWrap}>
                <Image
                    style={styles.actionSheetImage}
                    source={require("@/src/assets/next-delivery.png")}
                />
                <Text style={styles.text}>
                    Please tap on `Start Next Delivery` once {"\n"} go to next delivery.
                </Text>
                <Button onPress={onNextDelivery} width="80%" text="Start Next Delivery" />
            </View>
        </CustomBottomSheet>
    );
});

export default NextDelivery;

import { courierSetState } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { Image } from "expo-image";
import React, { forwardRef, useCallback } from "react";
import { Text, View } from "react-native";

export interface StartRouteRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface StartRouteProps {
    styles: any;
    onPress: () => void;
    data: { route_id: string };
    orderId: string;
}

const StartRoute = forwardRef<StartRouteRef, StartRouteProps>(function StartRoute(
    { styles, data, orderId, onPress },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);

    const startRoute = useCallback(async () => {
        try {
            const res = await courierSetState({
                body: {
                    state: "StartRoute",
                    route_id: +data.route_id,
                    order_id: +orderId,
                },
            });

            if (res.status === 200) {
                console.log("StartRoute:", res.data);
                onPress();
            }
        } catch (e) {
            console.log("startRouteError:", e);
        }
    }, [data?.route_id, orderId, onPress]);

    // Expose open / close / toggle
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
                    source={require("@/src/assets/start-route.png")}
                />
                <Text style={styles.text}>
                    Please tap on `Start Route` once {"\n"} you are ready to deliver the products.
                </Text>

                <Button onPress={startRoute} text="Start Route" width="90%" />
            </View>
        </CustomBottomSheet>
    );
});

export default StartRoute;

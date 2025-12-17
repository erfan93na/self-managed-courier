import { courierSetState } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { Image } from "expo-image";
import React, { forwardRef, useCallback } from "react";
import { Text, View } from "react-native";

export interface StartLoadingRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface StartLoadingProps {
    styles: any;
    onPress: () => void;
    data: {
        route_id: string;
    };
}

const StartLoading = forwardRef<StartLoadingRef, StartLoadingProps>(function StartLoading(
    { styles, onPress, data },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);

    const startLoading = useCallback(async () => {
        try {
            const res = await courierSetState({
                body: {
                    state: "StartLoading",
                    route_id: +data.route_id,
                },
            });
            if (res.status === 250) {
                console.log("StartLoading:", res.data);
            }
        } catch (e) {
            console.log("startLoadingError:", e);
        }
    }, [data?.route_id]);

    // Expose open / close / toggle methods
    React.useImperativeHandle(ref, () => ({
        open: () => bottomSheetRef.current?.open(),
        close: () => bottomSheetRef.current?.close(),
        toggle: () => bottomSheetRef.current?.toggle(),
    }));

    return (
        <CustomBottomSheet
            ref={bottomSheetRef}
            containerStyle={{
                borderTopRightRadius: 50,
                borderTopLeftRadius: 50,
                paddingVertical: 20,
                overflow: "hidden",
                backgroundColor: "white",
            }}
        >
            <View style={[styles.actionSheetSmartWrap]}>
                <Image
                    style={styles.actionSheetImage}
                    source={require("@/src/assets/loading.png")}
                />

                <Text style={styles.text}>
                    Please tap on `Start Loading` {"\n"}
                    once loading parcels are started.
                </Text>

                <Button
                    onPress={async () => {
                        await startLoading();
                        onPress();
                    }}
                    text="Start Loading..."
                    width="80%"
                />
            </View>
        </CustomBottomSheet>
    );
});

export default StartLoading;

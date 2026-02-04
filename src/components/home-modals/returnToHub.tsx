import { courierSetState } from "@/openapi";
import Button from "@/src/components/Button";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import React, { forwardRef } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { useLocation } from "@/src/hooks/useLocation";
import { getDistanceFromLatLonInMeters } from "@/src/utils/map";

export interface ReturnToHubRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface ReturnToHubProps {
    styles: any;

    hubLocation: [number, number];
    onPress: () => void;
}

const ReturnToHub = forwardRef<ReturnToHubRef, ReturnToHubProps>(function ReturnToHub(
    { styles, data, hubLocation, onPress },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);
    const { coords } = useLocation();

    const isWithin500m =
        coords && hubLocation
            ? getDistanceFromLatLonInMeters(
                  coords.latitude,
                  coords.longitude,
                  hubLocation[1],
                  hubLocation[0],
              ) <= 500
            : false;

    const handleReturnToHub = async () => {
        try {
            const res = await courierSetState({
                body: {
                    state: "ReturningToHub",
                    route_id: +data.route_id,
                },
            });
            if (res.status === 200) {
                console.log("Status updated to ReturningToHub");
            }
        } catch (e) {
            console.error("ReturnToHubError:", e);
        }
    };

    const openMap = () => {
        if (!hubLocation || hubLocation.length < 2) {
            return;
        }

        const lat = hubLocation[1];
        const lon = hubLocation[0];
        const url = `geo:${lat},${lon}?q=${lat},${lon}`;

        Linking.openURL(url).catch((err) => console.error("Failed to open map", err));
    };

    React.useImperativeHandle(ref, () => ({
        open: () => bottomSheetRef.current?.open(),
        close: () => bottomSheetRef.current?.close(),
        toggle: () => bottomSheetRef.current?.toggle(),
    }));

    return (
        <CustomBottomSheet ref={bottomSheetRef} containerStyle={styles.hubActionSheet}>
            <View style={styles.actionSheetHeader}>
                <View>
                    <Text style={styles.actionSheetHeaderTitle}>Return to Hub</Text>
                    <Text style={{ color: "white", width: 275 }} numberOfLines={1}>
                        {data?.hub?.lat}, {data?.hub?.lon}
                    </Text>
                </View>
                <Pressable style={styles.actionSheetHeaderButton} onPress={openMap}>
                    <Icon name="directions" size={30} color="white" />
                </Pressable>
            </View>

            <View style={styles.actionSheetWrap}>
                <Image style={styles.actionSheetImage} source={require("@/src/assets/hub.png")} />
                <Text style={styles.text}>
                    {!isWithin500m ? "You are too far from the hub to mark arrival.\n" : ""}
                    Please confirm your return to the hub to process remaining items.
                </Text>

                <Button
                    onPress={async () => {
                        // await handleReturnToHub();
                        onPress();
                    }}
                    width="80%"
                    text="Confirm Return to Hub"
                    disabled={!isWithin500m}
                />
            </View>
        </CustomBottomSheet>
    );
});

export default ReturnToHub;

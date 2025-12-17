import { courierScoreRouteEndpoint, courierSetState } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { forwardRef, useCallback, useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const SCORES = [1, 2, 3, 4, 5];
const STAR_ACTIVE_COLOR = "#FFC107";
const STAR_INACTIVE_COLOR = "#C4C4C4";

export interface RouteCompleteRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface RouteCompleteProps {
    styles: any;
    onPress: () => void;
    routeData: {
        route_id: string;
    };
}

const RouteComplete = forwardRef<RouteCompleteRef, RouteCompleteProps>(function RouteComplete(
    { styles, onPress, routeData },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);
    const [selectedScore, setSelectedScore] = useState(5);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Expose open/close/toggle
    React.useImperativeHandle(ref, () => ({
        open: () => bottomSheetRef.current?.open(),
        close: () => bottomSheetRef.current?.close(),
        toggle: () => bottomSheetRef.current?.toggle(),
    }));

    const onCompleteRoute = useCallback(async () => {
        if (isSubmitting) return;

        if (!selectedScore) {
            Alert.alert("Score required", "Please select a score between 1 and 5.");
            return;
        }

        try {
            setIsSubmitting(true);

            const res = await courierSetState({
                body: {
                    state: "FinishRoute",
                    route_id: +routeData.route_id,
                },
            });

            if (res?.status === 200) {
                await courierScoreRouteEndpoint({
                    body: {
                        route_id: +routeData.route_id,
                        score: selectedScore,
                    },
                });
                onPress();
            }
        } catch (e: any) {
            console.log("finishRouteError:", e?.response?.data || e.message);
            Alert.alert("Route not finished", "Please try again in a moment.");
        } finally {
            setIsSubmitting(false);
        }
    }, [isSubmitting, selectedScore, routeData?.route_id, onPress]);

    const renderScoreOption = useCallback(
        (score: number) => {
            const isActive = selectedScore >= score;
            return (
                <TouchableOpacity
                    key={score}
                    style={componentStyles.starTouchable}
                    onPress={() => setSelectedScore(score)}
                    accessibilityRole="button"
                    accessibilityState={{
                        selected: selectedScore === score,
                    }}
                    accessibilityLabel={`Set route score to ${score} star${score > 1 ? "s" : ""}`}
                >
                    <MaterialCommunityIcons
                        name={isActive ? "star" : "star-outline"}
                        size={36}
                        color={isActive ? STAR_ACTIVE_COLOR : STAR_INACTIVE_COLOR}
                    />
                </TouchableOpacity>
            );
        },
        [selectedScore],
    );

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
            <View style={styles.actionSheetSmartWrap}>
                <Image
                    style={styles.actionSheetImage}
                    source={require("@/src/assets/next-delivery.png")}
                />
                <Text style={styles.text}>Please rate this route before finishing it.</Text>
                <View style={componentStyles.scoresWrapper}>{SCORES.map(renderScoreOption)}</View>
                <Text style={styles.text}>Your feedback helps us improve future routes.</Text>
                <Button
                    onPress={onCompleteRoute}
                    width="80%"
                    text={isSubmitting ? "Submitting..." : "Finish Route"}
                />
            </View>
        </CustomBottomSheet>
    );
});

export default RouteComplete;

const componentStyles = StyleSheet.create({
    scoresWrapper: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 8,
    },
    starTouchable: {
        padding: 4,
    },
});

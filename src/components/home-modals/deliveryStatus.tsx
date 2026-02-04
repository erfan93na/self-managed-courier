import { courierSetState, OrdersOutput, UndeliveredMissionStatus } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import React, { forwardRef, useCallback, useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import { TextField } from "../ui-inputs";

export interface DeliveryStatusRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface DeliveryStatusProps {
    styles: any;
    onPress: () => void;
    orderDetails: OrdersOutput;
    routeData: {
        route_id: string;
    };
}

type PendingAction =
    | { type: "Delivered" }
    | { type: "Undelivered"; status: UndeliveredMissionStatus }
    | null;

const DeliveryStatus = forwardRef<DeliveryStatusRef, DeliveryStatusProps>(function DeliveryStatus(
    { styles, onPress, orderDetails, routeData },
    ref,
) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);

    const [undeliveredStat, setUndeliveredStat] = useState(false);
    const [pendingAction, setPendingAction] = useState<PendingAction>(null);
    const [comment, setComment] = useState("");

    const isCollection = orderDetails?.is_return;
    const actionText = isCollection ? "Collection" : "Delivery";
    const statusText = isCollection ? "Collected" : "Delivered";
    const unstatusText = isCollection ? "Uncollected" : "Undelivered";

    useEffect(() => {
        setUndeliveredStat(false);
        setPendingAction(null);
        setComment("");
    }, [orderDetails?.id]);

    const submitDelivered = useCallback(async () => {
        try {
            const res = await courierSetState({
                body: {
                    state: "Delivered",
                    route_id: +routeData.route_id,
                    order_id: +orderDetails.id,
                    ...(comment && { comment }),
                },
            });
            if (res.status === 200) onPress();
        } catch (e) {
            console.log(e);
        }
    }, [routeData?.route_id, orderDetails?.id, comment, onPress]);

    const submitUndelivered = useCallback(
        async (status: UndeliveredMissionStatus) => {
            try {
                const res = await courierSetState({
                    body: {
                        state: "Undelivered",
                        route_id: +routeData.route_id,
                        order_id: +orderDetails.id,
                        undeliver_type: status,
                        ...(comment && { comment }),
                    },
                });
                if (res.status === 200) onPress();
            } catch (e) {
                console.log(e);
            }
        },
        [routeData?.route_id, orderDetails?.id, comment, onPress],
    );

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
                backgroundColor: "white",
                overflow: "hidden",
            }}
        >
            {pendingAction ? (
                <View style={styles.actionSheetSmartWrap}>
                    <TextField
                        value={comment}
                        onChangeText={setComment}
                        placeholder="Optional comment..."
                        multiline
                        containerStyle={{
                            width: "85%",
                            marginVertical: 15,
                        }}
                        style={{
                            minHeight: 80,
                            textAlignVertical: "top",
                        }}
                    />

                    <Button
                        width="85%"
                        text="Confirm"
                        onPress={() => {
                            if (pendingAction.type === "Delivered") {
                                submitDelivered();
                            } else {
                                submitUndelivered(pendingAction.status);
                            }
                        }}
                    />

                    <Button
                        width="85%"
                        text="Back"
                        style={{ marginTop: 10 }}
                        onPress={() => setPendingAction(null)}
                    />
                </View>
            ) : undeliveredStat ? (
                <View style={styles.actionSheetSmartWrap}>
                    <Button
                        onPress={() =>
                            setPendingAction({
                                type: "Undelivered",
                                status: "Undelivered_Unreachable_Address",
                            })
                        }
                        width="85%"
                        style={{ marginBottom: 10 }}
                        text={`${unstatusText} Unreachable Address`}
                    />
                    <Button
                        onPress={() =>
                            setPendingAction({
                                type: "Undelivered",
                                status: "Undelivered_Unreachable_Customer",
                            })
                        }
                        width="85%"
                        style={{ marginBottom: 10 }}
                        text={`${unstatusText} Unreachable Customer`}
                    />
                    <Button
                        onPress={() =>
                            setPendingAction({
                                type: "Undelivered",
                                status: "Undelivered_Unreachable_Dispatch",
                            })
                        }
                        width="85%"
                        text={`${unstatusText} Unreachable Dispatch`}
                    />
                </View>
            ) : (
                <View style={styles.actionSheetSmartWrap}>
                    <Image
                        style={styles.actionSheetImage}
                        source={require("@/src/assets/delivered-undelivered.png")}
                    />
                    <Text style={{ color: "#ACACAC", marginTop: 10 }}>{actionText} Address</Text>
                    <Text style={[styles.text, { marginTop: 10 }]}>
                        {orderDetails?.recipient?.address || "Address not provided"}
                    </Text>

                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            width: "90%",
                            marginTop: 15,
                        }}
                    >
                        <Button
                            onPress={() => setPendingAction({ type: "Delivered" })}
                            width="45%"
                            text={statusText}
                        />
                        <Button
                            onPress={() => setUndeliveredStat(true)}
                            width="45%"
                            text={unstatusText}
                        />
                    </View>
                </View>
            )}
        </CustomBottomSheet>
    );
});

export default DeliveryStatus;

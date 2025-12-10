import { courierSetState, UndeliveredMissionStatus } from "@/openapi";
import Button from "@/src/components/Button";
import CustomBottomSheet, { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import React, { forwardRef, useCallback, useEffect, useState } from "react";
import { Image, Text, View } from "react-native";

export interface DeliveryStatusRef {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

interface DeliveryStatusProps {
  styles: any;
  onPress: () => void;
  orderDetails: {
    id: string;
    address: string;
  };
  routeData: {
    route_id: string;
  };
}

const DeliveryStatus = forwardRef<DeliveryStatusRef, DeliveryStatusProps>(
  function DeliveryStatus({ styles, onPress, orderDetails, routeData }, ref) {
    const bottomSheetRef = React.useRef<BottomSheetRef>(null);
    const [undeliveredStat, setUndeliveredStat] = useState(false);

    useEffect(() => setUndeliveredStat(false), [orderDetails?.id]);

    const onDelivered = useCallback(async () => {
      try {
        const res = await courierSetState({
          body: {
            state: "Delivered",
            route_id: +routeData.route_id,
            order_id: +orderDetails.id,
          },
        });
        if (res.status === 200) onPress();
      } catch (e) {
        console.log(e);
      }
    }, [routeData?.route_id, orderDetails?.id, onPress]);

    const onUndelivered = useCallback(
      async (status: UndeliveredMissionStatus) => {
        try {
          const res = await courierSetState({
            body: {
              state: "Undelivered",
              route_id: +routeData.route_id,
              order_id: +orderDetails.id,
              undeliver_type: status,
            },
          });
          if (res.status === 200) onPress();
        } catch (e) {
          console.log(e);
        }
      },
      [routeData?.route_id, orderDetails?.id, onPress]
    );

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
          paddingVertical: 20, backgroundColor: 'white',
          overflow: 'hidden',
        }}
      >
        {undeliveredStat ? (
          <View style={styles.actionSheetSmartWrap}>
            <Button
              onPress={() => onUndelivered("Undelivered_Unreachable_Address")}
              width="85%"
              style={{ marginBottom: 10 }}
              text="Undelivered Unreachable Address"
            />
            <Button
              onPress={() => onUndelivered("Undelivered_Unreachable_Customer")}
              width="85%"
              style={{ marginBottom: 10 }}
              text="Undelivered Unreachable Customer"
            />
            <Button
              onPress={() => onUndelivered("Undelivered_Unreachable_Dispatch")}
              width="85%"
              text="Undelivered Unreachable Dispatch"
            />
          </View>
        ) : (
          <View style={styles.actionSheetSmartWrap}>
            <Image
              style={styles.actionSheetImage}
              source={require("@/src/assets/delivered-undelivered.png")}
            />
            <Text style={{ color: "#ACACAC", marginTop: 10 }}>Delivery Address</Text>
            <Text style={[styles.text, { marginTop: 0 }]}>{orderDetails?.address}</Text>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                width: "90%",
                marginTop: 15,
              }}
            >
              <Button onPress={onDelivered} width="45%" text="Delivered" />
              <Button onPress={() => setUndeliveredStat(true)} width="45%" text="Undelivered" />
            </View>
          </View>
        )}
      </CustomBottomSheet>
    );
  }
);

export default DeliveryStatus;

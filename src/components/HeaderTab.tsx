import {
    CourierRoutesOutputHub,
    CourierRoutesOutputShift,
    UserInfo,
    UserInfoWithAvatar,
} from "@/openapi";
import { BASE_URL } from "@/src/config";
import React, { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

interface HeaderTabProps {
    hub?: CourierRoutesOutputHub;
    shift?: CourierRoutesOutputShift;
    userInfo?: UserInfoWithAvatar;
    onPress?: () => void;
}

const HeaderTab: React.FC<HeaderTabProps> = ({ hub, shift, userInfo, onPress }) => {
    const hubName = hub?.name?.replace(/HUB/i, "") ?? "Pending..";

    const getFullName = (user?: UserInfo) => {
        if (!user) return null;
        const parts = [user.first_name, user.middle_name, user.last_name].filter(Boolean);
        return parts.length > 0 ? parts.join(" ") : null;
    };

    const displayName = userInfo ? getFullName(userInfo) : "Courier";
    const shiftText =
        shift?.start_hour && shift?.end_hour
            ? `${shift.start_hour}-${shift.end_hour}`
            : "Pending..";

    const avatarUri =
        userInfo?.avatar?.file_path && userInfo?.avatar?.file_name
            ? {
                  uri: `${BASE_URL}${userInfo.avatar.file_path}${userInfo.avatar.file_name}`,
              }
            : require("@/src/assets/avatar.png");

    return (
        <Pressable
            style={styles.headerWrapper}
            onPress={onPress}
            android_ripple={{ color: "rgba(0,0,0,0.1)" }}
        >
            <View style={styles.avatarWrapper}>
                <Image style={styles.avatar} source={avatarUri} />
            </View>

            <View style={styles.infoWrapper}>
                <Text style={styles.nameText}>{displayName}</Text>
                <View style={styles.hubShiftWrapper}>
                    <Text style={styles.labelText}>Hub: </Text>
                    <Text style={styles.valueText}>{hubName} </Text>
                    <Text style={styles.labelText}>Shift: </Text>
                    <Text style={styles.valueText}>{shiftText}</Text>
                </View>
            </View>

            <View style={styles.vehicleWrapper}>
                <Image source={require("@/src/assets/car.png")} style={styles.vehicleIcon} />
                {/* <Text style={styles.vehicleText}>EKY0055</Text> */}
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    headerWrapper: {
        backgroundColor: "white",
        width: "90%",
        height: 73,
        borderRadius: 40,
        position: "absolute",
        top: 50,
        zIndex: 9999,
        alignSelf: "center",
        paddingHorizontal: 10,
        flexDirection: "row",
        alignItems: "center",
    },
    avatarWrapper: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: "hidden",
    },
    avatar: {
        width: "100%",
        height: "100%",
    },
    infoWrapper: {
        flex: 1,
        marginLeft: 10,
    },
    nameText: {
        fontWeight: "bold",
        fontSize: 16,
    },
    hubShiftWrapper: {
        flexDirection: "row",
        marginTop: 2,
    },
    labelText: {
        fontSize: 12,
    },
    valueText: {
        fontSize: 12,
        fontWeight: "bold",
    },
    vehicleWrapper: {
        position: "absolute",
        right: 20,
        alignItems: "center",
    },
    vehicleIcon: {
        marginBottom: 2,
    },
    vehicleText: {
        fontSize: 14,
    },
});

export default memo(HeaderTab);

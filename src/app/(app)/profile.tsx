// app/(main)/profile.tsx
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import { BASE_URL } from "@/src/config";
import { IconSetName } from "@/src/types";
import { lightTheme } from "@/src/utils/theme";
import { toZonedTime } from "date-fns-tz";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCourierStore } from "../../stores/useCourierStore";
export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const { info, loading, timezone, fetchTimezone } = useCourierStore();
    const [serverTime, setServerTime] = useState("");
    const [regionLabel, setRegionLabel] = useState("");

    useEffect(() => {
        if (!timezone) fetchTimezone();
    }, []);

    // Format server time using date-fns-tz
    const formatServerTime = (tz: string) => {
        try {
            const now = new Date();
            const zonedTime = toZonedTime(now, tz);
            return format(zonedTime, "MMM dd, yyyy • hh:mm a");
        } catch {
            return "";
        }
    };

    // Update every 30 seconds
    useEffect(() => {
        if (!timezone) return;

        const update = () => setServerTime(formatServerTime(timezone));
        update();

        const id = setInterval(update, 30000);
        return () => clearInterval(id);
    }, [timezone]);

    // Parse timezone into region label
    const parseRegionLabel = (tz: string | undefined) => {
        if (!tz) return "";
        const parts = tz.split("/");
        if (parts.length === 1) return parts[0];
        return `${parts[1].replace("_", " ")}, ${parts[0]}`;
    };

    useEffect(() => {
        setRegionLabel(parseRegionLabel(timezone));
    }, [timezone]);
    // Construct name
    const getFullName = () => {
        if (!info) return "Courier";
        const parts = [info.first_name, info.middle_name, info.last_name].filter(Boolean);
        return parts.join(" ") || "Courier";
    };

    // Reusable row component
    const InfoRow = ({
        icon,
        label,
        value,
    }: {
        icon: IconSetName<typeof Icon>;
        label: string;
        value?: string;
    }) => (
        <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
                <Icon name={icon} size={22} color={lightTheme.theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value || "N/A"}</Text>
            </View>
        </View>
    );
    return (
        <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
            {loading ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading...</Text>
                </View>
            ) : (
                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                    {/* Profile Header */}
                    <View style={styles.profileHeader}>
                        <View style={styles.avatarContainer}>
                            <Image
                                style={styles.avatar}
                                source={
                                    info?.avatar && info.avatar.file_path && info.avatar.file_name
                                        ? {
                                              uri:
                                                  BASE_URL +
                                                  info.avatar.file_path +
                                                  info.avatar.file_name,
                                          }
                                        : require("../../assets/avatar.png")
                                }
                            />
                        </View>

                        <Text style={styles.userName}>{getFullName()}</Text>
                        {info?.email && <Text style={styles.userEmail}>{info.email}</Text>}
                    </View>

                    {/* Personal Information */}
                    <View style={styles.infoSection}>
                        <Text style={styles.sectionTitle}>Personal Information</Text>

                        <View style={styles.infoCard}>
                            <InfoRow icon="account" label="Full Name" value={getFullName()} />

                            {info?.phone_number && (
                                <>
                                    <View style={styles.divider} />
                                    <InfoRow icon="phone" label="Phone" value={info.phone_number} />
                                </>
                            )}

                            <View style={styles.divider} />
                            <InfoRow icon="email" label="Email" value={info?.email} />
                        </View>
                    </View>

                    {/* Time Settings */}
                    <View style={styles.infoSection}>
                        <Text style={styles.sectionTitle}>Time Settings</Text>

                        <View style={styles.infoCard}>
                            <InfoRow
                                icon="clock-outline"
                                label="Server Time"
                                value={serverTime || "Not available"}
                            />

                            <View style={styles.divider} />

                            <InfoRow
                                icon="earth"
                                label="Region"
                                value={
                                    timezone
                                        ? `${regionLabel}${regionLabel ? " • " : ""}${timezone}`
                                        : "Not configured"
                                }
                            />
                        </View>
                    </View>
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.theme.screen,
    },

    headerTitle: {
        fontSize: 22,
        color: lightTheme.theme.white,
        fontWeight: "bold",
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        color: lightTheme.theme.subText,
        fontSize: 16,
    },

    profileHeader: {
        backgroundColor: lightTheme.theme.primary,
        alignItems: "center",
        paddingVertical: 30,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        overflow: "hidden",
        borderWidth: 3,
        borderColor: lightTheme.theme.white,
        marginBottom: 15,
    },
    avatar: { width: "100%", height: "100%" },

    userName: {
        fontSize: 24,
        fontWeight: "700",
        color: lightTheme.theme.white,
    },
    userEmail: {
        fontSize: 16,
        color: lightTheme.theme.white,
        opacity: 0.9,
        marginTop: 4,
    },

    infoSection: { padding: 20, paddingTop: 0 },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: lightTheme.theme.text,
        marginTop: 20,
        marginBottom: 12,
    },
    infoCard: {
        backgroundColor: lightTheme.theme.white,
        borderRadius: 12,
        padding: 15,
        elevation: 3,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: lightTheme.theme.gray.ultraLight,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },

    infoLabel: {
        fontSize: 12,
        color: lightTheme.theme.subText,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: "500",
        color: lightTheme.theme.text,
    },

    divider: {
        height: 1,
        backgroundColor: lightTheme.theme.border,
        marginVertical: 8,
    },
});

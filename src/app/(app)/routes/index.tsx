// app/(drawer)/routes.tsx
import { RouteReadSchema, RouteStates, v2RouteCourierListRoutes } from "@/openapi";
import { lightTheme } from "@/src/utils/theme";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { DrawerToggleButton } from "@react-navigation/drawer";
import { format, parseISO } from "date-fns";
import { useNavigationContainerRef, useRouter } from "expo-router";
import Drawer from "expo-router/drawer";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PAGE_SIZE = 10;

const RoutesScreen = () => {
    const router = useRouter();
    const [routes, setRoutes] = useState<RouteReadSchema[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const navigation = useNavigationContainerRef();
    const insets = useSafeAreaInsets();
    const fetchRoutes = useCallback(async (pageNum = 1) => {
        try {
            if (pageNum === 1) setLoading(true);
            const res = await v2RouteCourierListRoutes({
                query: { page: pageNum, size: PAGE_SIZE },
            });
            const data = res.data;

            if (pageNum === 1) {
                setRoutes(data?.items || []);
            } else {
                setRoutes((prev) => [...prev, ...(data?.items || [])]);
            }

            setPage(data?.page || 1);
            setTotalPages(data?.pages || 1);

            // Set total count here
            setTotalCount(data?.total || 0);
        } catch (error) {
            console.log("Error fetching routes:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRoutes(1);
    }, [fetchRoutes]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRoutes(1);
    };

    const loadMore = () => {
        if (page < totalPages && !loading) {
            fetchRoutes(page + 1);
        }
    };

    const getStatusColor = (status?: RouteStates) => {
        switch (status?.toLowerCase()) {
            case "loading":
                return lightTheme.theme.warning;
            case "ongoing":
                return lightTheme.theme.primary;
            case "done":
                return lightTheme.theme.success;
            case "scheduled":
                return lightTheme.theme.blue;
            default:
                return lightTheme.theme.subText;
        }
    };

    const formatTime = (timeString?: string) => {
        if (!timeString) return "N/A";
        const parsed = parseISO(`1970-01-01T${timeString}`);
        return format(parsed, "HH:mm");
    };

    const formatDateTime = (dateTimeString?: string) => {
        if (!dateTimeString) return "N/A";
        try {
            return format(parseISO(dateTimeString), "MMM dd, yyyy HH:mm");
        } catch {
            return "N/A";
        }
    };

    const formatDuration = (seconds?: number) => {
        if (!seconds) return "N/A";
        const totalMinutes = Math.floor(seconds / 60);
        const hours = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };

    const formatDistance = (meters?: number) => {
        if (!meters) return "N/A";
        return meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${meters} m`;
    };

    const RouteCard = ({ route }: { route: RouteReadSchema }) => (
        <View style={styles.routeCard}>
            <View style={styles.routeHeader}>
                <View style={styles.routeHeaderLeft}>
                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: getStatusColor(route.status ?? undefined),
                            },
                        ]}
                    >
                        <Text style={styles.statusText}>{route.status || "N/A"}</Text>
                    </View>
                    <Text style={styles.routeName} numberOfLines={1}>
                        {route.route_name || "Unnamed Route"}
                    </Text>
                </View>
            </View>

            <View style={styles.routeBody}>
                <View style={styles.infoRow}>
                    <Icon
                        name="warehouse"
                        size={18}
                        color={lightTheme.theme.primary}
                        style={styles.icon}
                    />
                    <Text style={styles.infoText}>{route.hub_name || "N/A"}</Text>
                </View>

                <View style={styles.infoRow}>
                    <Icon
                        name="clock-outline"
                        size={18}
                        color={lightTheme.theme.primary}
                        style={styles.icon}
                    />
                    <Text style={styles.infoText}>
                        {formatTime(route.start_time ?? undefined)} -{" "}
                        {formatTime(route.finish_time ?? undefined)}
                    </Text>
                </View>

                {route.actual_start_time && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="play-circle-outline"
                            size={18}
                            color={lightTheme.theme.success}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Started: {formatDateTime(route.actual_start_time)}
                        </Text>
                    </View>
                )}

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Icon name="package-variant" size={16} color={lightTheme.theme.subText} />
                        <Text style={styles.statText}>
                            {route.number_of_missions || 0} missions
                        </Text>
                    </View>
                    <View style={styles.statItem}>
                        <Icon name="timer-outline" size={16} color={lightTheme.theme.subText} />
                        <Text style={styles.statText}>
                            {formatDuration(route.duration ?? undefined)}
                        </Text>
                    </View>
                    <View style={styles.statItem}>
                        <Icon
                            name="map-marker-distance"
                            size={16}
                            color={lightTheme.theme.subText}
                        />
                        <Text style={styles.statText}>
                            {formatDistance(route.distance ?? undefined)}
                        </Text>
                    </View>
                </View>

                <View style={styles.metaRow}>
                    <Text style={styles.metaText}>
                        Created: {formatDateTime(route.created_at ?? undefined)}
                    </Text>
                    {route.courier_username && (
                        <Text style={styles.metaText}>Courier: {route.courier_username}</Text>
                    )}
                </View>

                <TouchableOpacity
                    style={styles.viewMissionsButton}
                    onPress={() =>
                        router.push(
                            `/routes/${route.id}?routeName=${route.route_name}&numberOfMissions=${route.number_of_missions}`,
                        )
                    }
                >
                    <Icon
                        name="package-variant"
                        size={18}
                        color={lightTheme.theme.white}
                        style={styles.buttonIcon}
                    />
                    <Text style={styles.viewMissionsButtonText}>View Missions</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <>
            <Drawer.Screen
                options={{
                    headerStyle: { backgroundColor: lightTheme.theme.primary },
                    headerTintColor: lightTheme.theme.white,
                    title: "Routes",
                    headerLeft: () => (
                        <DrawerToggleButton tintColor={lightTheme.theme.white}></DrawerToggleButton>
                    ),
                    headerRight: () => (
                        <View>
                            <Text
                                style={{
                                    fontWeight: "600",
                                    fontSize: 14,
                                    color: lightTheme.theme.white,
                                }}
                            >
                                {totalCount > 0
                                    ? `${totalCount} Route${totalCount !== 1 ? "s" : ""}`
                                    : ""}{" "}
                            </Text>
                        </View>
                    ),
                }}
            />

            <FlatList
                contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
                data={routes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <RouteCard route={item} />}
                onEndReached={loadMore}
                onEndReachedThreshold={0.2}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Icon name="map-outline" size={64} color={lightTheme.theme.subText} />
                            <Text style={styles.emptyText}>No routes found</Text>
                            <Text style={styles.emptySubText}>
                                Pull down to refresh or check back later
                            </Text>
                        </View>
                    ) : null
                }
                ListFooterComponent={
                    page < totalPages ? (
                        <View style={styles.loadMoreContainer}>
                            <ActivityIndicator size="small" color={lightTheme.theme.primary} />
                            <Text style={styles.loadMoreText}>Loading more...</Text>
                        </View>
                    ) : null
                }
            />
        </>
    );
};

// Drawer screen options to show route count in headerRight

const styles = StyleSheet.create({
    routeCard: {
        backgroundColor: lightTheme.theme.white,
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    routeHeader: { marginBottom: 12 },
    routeHeaderLeft: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 10,
    },
    statusText: {
        color: lightTheme.theme.white,
        fontSize: 12,
        fontWeight: "600",
        textTransform: "capitalize",
    },
    routeName: {
        fontSize: 16,
        fontWeight: "600",
        color: lightTheme.theme.text,
        flex: 1,
    },
    routeBody: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    icon: { marginRight: 10 },
    infoText: { fontSize: 14, color: lightTheme.theme.text, flex: 1 },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 12,
        marginBottom: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    statItem: { flexDirection: "row", alignItems: "center" },
    statText: { fontSize: 12, color: lightTheme.theme.subText, marginLeft: 4 },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    metaText: { fontSize: 11, color: lightTheme.theme.subText },
    viewMissionsButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: lightTheme.theme.primary,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginTop: 12,
    },
    buttonIcon: { marginRight: 8 },
    viewMissionsButtonText: {
        color: lightTheme.theme.white,
        fontSize: 14,
        fontWeight: "600",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: "600",
        color: lightTheme.theme.text,
        marginTop: 20,
    },
    emptySubText: {
        fontSize: 14,
        color: lightTheme.theme.subText,
        marginTop: 8,
    },
    loadMoreContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 20,
    },
    loadMoreText: {
        marginLeft: 10,
        fontSize: 14,
        color: lightTheme.theme.subText,
    },
});

export default RoutesScreen;

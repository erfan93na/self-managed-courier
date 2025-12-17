// app/(drawer)/routes/[routeId].tsx
import { MissionReadSchema, MissionStatus, v2MissionCourierListMissions } from "@/openapi";
import { lightTheme } from "@/src/utils/theme";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { format, parseISO } from "date-fns";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

const PAGE_SIZE = 10;

const RouteMissionsScreen = () => {
    const params = useLocalSearchParams();
    const routeId = +(params.routeId as string);
    const numberOfMissions = +(params.numberOfMissions as string);
    const routeName = params.routeName as string;
    const [missions, setMissions] = useState<MissionReadSchema[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchMissions = useCallback(
        async (pageNum = 1) => {
            try {
                if (pageNum === 1) setLoading(true);
                const res = await v2MissionCourierListMissions({
                    path: { route_id: routeId },
                    query: { page: pageNum, size: PAGE_SIZE },
                });
                const data = res.data;
                if (pageNum === 1) {
                    setMissions(data?.items || []);
                } else {
                    setMissions((prev) => [...prev, ...(data?.items || [])]);
                }
                setPage(data?.page || 1);
                setTotalPages(data?.pages || 1);
            } catch (error) {
                console.log("Error fetching missions:", error);
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [routeId],
    );

    useEffect(() => {
        if (routeId) fetchMissions(1);
    }, [fetchMissions, routeId]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchMissions(1);
    };

    const loadMore = () => {
        if (page < totalPages && !loading) fetchMissions(page + 1);
    };

    const getStatusColor = (status?: MissionStatus) => {
        switch (status?.toLowerCase()) {
            case "delivered":
                return lightTheme.theme.success;
            case "cancelled":
                return lightTheme.theme.danger;
            case "undelivered":
                return lightTheme.theme.warning;
            case "pending":
                return lightTheme.theme.blue;
            default:
                return lightTheme.theme.subText;
        }
    };

    const formatDateTime = (dateTime?: string) => {
        if (!dateTime) return "N/A";
        try {
            return format(parseISO(dateTime), "MMM dd, yyyy HH:mm");
        } catch {
            return "N/A";
        }
    };

    const formatTime = (time?: string) => {
        if (!time) return "N/A";
        try {
            return format(parseISO(`1970-01-01T${time}`), "HH:mm");
        } catch {
            return "N/A";
        }
    };

    const formatDuration = (seconds?: number) => {
        if (seconds == null) return "N/A";
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };

    const formatDistance = (meters?: number) => {
        if (meters == null) return "N/A";
        return meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${meters} m`;
    };

    const MissionCard = ({ mission }: { mission: MissionReadSchema }) => (
        <View style={styles.missionCard}>
            <View style={styles.missionHeader}>
                <View style={styles.missionHeaderLeft}>
                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: getStatusColor(mission.status ?? undefined),
                            },
                        ]}
                    >
                        <Text style={styles.statusText}>{mission.status || "N/A"}</Text>
                    </View>
                    <Text style={styles.missionId}>Mission #{mission.id}</Text>
                </View>
                {mission.position_in_route && (
                    <View style={styles.positionBadge}>
                        <Text style={styles.positionText}>
                            Position: {mission.position_in_route}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.missionBody}>
                {mission.lat != null && mission.lon != null && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="map-marker"
                            size={18}
                            color={lightTheme.theme.primary}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            {mission.lat.toFixed(6)}, {mission.lon.toFixed(6)}
                        </Text>
                    </View>
                )}

                {mission.arrival_time && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="clock-outline"
                            size={18}
                            color={lightTheme.theme.primary}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Arrival: {formatTime(mission.arrival_time)}
                        </Text>
                    </View>
                )}

                {mission.actual_arrival_time && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="check-circle-outline"
                            size={18}
                            color={lightTheme.theme.success}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Actual: {formatDateTime(mission.actual_arrival_time)}
                        </Text>
                    </View>
                )}

                <View style={styles.statsRow}>
                    {mission.cumulative_duration != null && (
                        <View style={styles.statItem}>
                            <Icon name="timer-outline" size={16} color={lightTheme.theme.subText} />
                            <Text style={styles.statText}>
                                Duration: {formatDuration(mission.cumulative_duration)}
                            </Text>
                        </View>
                    )}
                    {mission.cumulative_distance != null && (
                        <View style={styles.statItem}>
                            <Icon
                                name="map-marker-distance"
                                size={16}
                                color={lightTheme.theme.subText}
                            />
                            <Text style={styles.statText}>
                                Distance: {formatDistance(mission.cumulative_distance)}
                            </Text>
                        </View>
                    )}
                </View>

                {mission.service_time != null && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="wrench-outline"
                            size={18}
                            color={lightTheme.theme.subText}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Service Time: {formatDuration(mission.service_time)}
                        </Text>
                    </View>
                )}

                {mission.actual_service_time != null && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="check-all"
                            size={18}
                            color={lightTheme.theme.success}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Actual Service: {formatDuration(mission.actual_service_time)}
                        </Text>
                    </View>
                )}

                {mission.is_return && (
                    <View style={styles.returnBadge}>
                        <Icon name="arrow-u-left-top" size={16} color={lightTheme.theme.warning} />
                        <Text style={styles.returnText}>Return Mission</Text>
                    </View>
                )}

                {mission.delivery_scan_parcel_barcode && (
                    <View style={styles.infoRow}>
                        <Icon
                            name="barcode"
                            size={18}
                            color={lightTheme.theme.primary}
                            style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                            Barcode: {mission.delivery_scan_parcel_barcode}
                        </Text>
                    </View>
                )}

                <View style={styles.metaRow}>
                    <Text style={styles.metaText}>
                        Created: {formatDateTime(mission.created_at ?? undefined)}
                    </Text>
                    {mission.actual_mission_completed_time && (
                        <Text style={styles.metaText}>
                            Completed: {formatDateTime(mission.actual_mission_completed_time)}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );

    return (
        <>
            <Stack.Screen
                options={{
                    title: routeName,
                    headerStyle: { backgroundColor: lightTheme.theme.primary },
                    headerTintColor: lightTheme.theme.white,
                    headerRight: () => (
                        <View style={{ marginLeft: 16 }}>
                            <Text
                                style={{
                                    fontWeight: "600",
                                    fontSize: 14,
                                    color: lightTheme.theme.white,
                                }}
                            >
                                {numberOfMissions > 0
                                    ? `${numberOfMissions} Mission${numberOfMissions !== 1 ? "s" : ""}`
                                    : ""}
                            </Text>
                        </View>
                    ),
                }}
            />
            <FlatList
                contentContainerStyle={{ paddingBottom: 24 }}
                data={missions}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <MissionCard mission={item} />}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                onEndReached={loadMore}
                onEndReachedThreshold={0.2}
                ListEmptyComponent={
                    !loading ? (
                        <>
                            {numberOfMissions && numberOfMissions > 0 && page >= totalPages ? (
                                <View style={styles.emptyContainer}>
                                    <Icon name="lock" size={64} color={lightTheme.theme.subText} />
                                    <Text style={styles.emptyText}>Missions not yet available</Text>
                                    <Text style={styles.emptySubText}>
                                        Start the route to unlock missions
                                    </Text>
                                    <View style={styles.moreMissionsCard}>
                                        <Text style={styles.moreMissionsTitle}>
                                            {numberOfMissions} mission
                                            {numberOfMissions !== 1 ? "s" : ""} in this route
                                        </Text>
                                        <Text style={styles.moreMissionsSubtext}>
                                            Complete missions to unlock the next ones
                                        </Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.emptyContainer}>
                                    <Icon
                                        name="package-variant-closed"
                                        size={64}
                                        color={lightTheme.theme.subText}
                                    />
                                    <Text style={styles.emptyText}>No missions found</Text>
                                    <Text style={styles.emptySubText}>
                                        Pull down to refresh or check back later
                                    </Text>
                                </View>
                            )}
                        </>
                    ) : null
                }
                ListFooterComponent={
                    <>
                        {page < totalPages ? (
                            <View style={styles.loadMoreContainer}>
                                <ActivityIndicator size="small" color={lightTheme.theme.primary} />
                                <Text style={styles.loadMoreText}>Loading more...</Text>
                            </View>
                        ) : null}
                        {missions.length &&
                        numberOfMissions &&
                        missions.length < numberOfMissions &&
                        page >= totalPages ? (
                            <View style={styles.moreMissionsCard}>
                                <Icon
                                    name="lock"
                                    size={32}
                                    color={lightTheme.theme.subText}
                                    style={styles.lockIcon}
                                />
                                <Text style={styles.moreMissionsTitle}>More missions ahead</Text>
                                <Text style={styles.moreMissionsText}>
                                    {numberOfMissions - missions.length} more mission
                                    {numberOfMissions - missions.length !== 1 ? "s" : ""} remaining
                                </Text>
                                <Text style={styles.moreMissionsSubtext}>
                                    Complete current mission to unlock next
                                </Text>
                            </View>
                        ) : null}
                    </>
                }
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.theme.screen,
    },
    header: {
        backgroundColor: lightTheme.theme.primary,
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: lightTheme.theme.white,
        flex: 1,
        marginRight: 10,
    },
    headerRight: {
        alignItems: "flex-end",
    },
    headerCount: {
        fontSize: 12,
        color: lightTheme.theme.white,
        opacity: 0.9,
    },
    scrollView: {
        flex: 1,
    },
    scrollViewContent: {
        paddingBottom: 24,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        fontSize: 16,
        color: lightTheme.theme.subText,
        marginTop: 10,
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
    missionCard: {
        backgroundColor: lightTheme.theme.white,
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    missionHeader: {
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    missionHeaderLeft: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        flex: 1,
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
    missionId: {
        fontSize: 16,
        fontWeight: "600",
        color: lightTheme.theme.text,
    },
    positionBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: lightTheme.theme.border,
    },
    positionText: {
        fontSize: 11,
        color: lightTheme.theme.subText,
        fontWeight: "500",
    },
    missionBody: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    icon: {
        marginRight: 10,
    },
    infoText: {
        fontSize: 14,
        color: lightTheme.theme.text,
        flex: 1,
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 12,
        marginBottom: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    statItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    statText: {
        fontSize: 12,
        color: lightTheme.theme.subText,
        marginLeft: 4,
    },
    returnBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: lightTheme.theme.warning + "20",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 8,
        marginBottom: 8,
    },
    returnText: {
        fontSize: 12,
        color: lightTheme.theme.warning,
        fontWeight: "600",
        marginLeft: 6,
    },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: lightTheme.theme.border,
    },
    metaText: {
        fontSize: 11,
        color: lightTheme.theme.subText,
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
    moreMissionsCard: {
        backgroundColor: lightTheme.theme.white,
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 16,
        borderRadius: 12,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
        borderWidth: 1,
        borderColor: lightTheme.theme.border,
        borderStyle: "dashed",
    },
    lockIcon: {
        marginBottom: 12,
        opacity: 0.6,
    },
    moreMissionsTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: lightTheme.theme.text,
        marginBottom: 8,
    },
    moreMissionsText: {
        fontSize: 14,
        color: lightTheme.theme.primary,
        fontWeight: "500",
        marginBottom: 4,
    },
    moreMissionsSubtext: {
        fontSize: 12,
        color: lightTheme.theme.subText,
        marginTop: 4,
        textAlign: "center",
    },
});

export default RouteMissionsScreen;

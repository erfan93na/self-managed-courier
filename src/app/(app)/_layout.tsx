// app/(authenticated)/_layout.tsx
import { LocationProvider } from "@/src/components/LocationProvider";
import { BASE_URL } from "@/src/config";
import { useAuthStore } from "@/src/stores/useAuthStore";
import { useCourierStore } from "@/src/stores/useCourierStore";
import { IconSetName } from "@/src/types";
import { lightTheme } from "@/src/utils/theme";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { Href, useNavigationContainerRef, useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { useEffect } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

function CustomDrawerContent() {
    const router = useRouter();
    const { signOut } = useAuthStore();
    const { info: userData } = useCourierStore(); // assuming userData is in courierStore

    const handleLogout = async () => {
        closeDrawer();
        signOut();
    };

    interface MenuItem {
        id: string;
        title: string;
        icon: IconSetName<typeof Icon>;
        route?: Href;
        onPress?: () => void;
        isDestructive?: boolean;
    }

    const menuItems: MenuItem[] = [
        { id: "home", title: "Home", icon: "home", route: "/" },
        { id: "profile", title: "Profile", icon: "account", route: "/profile" },
        {
            id: "routes",
            title: "Routes",
            icon: "map-marker-multiple",
            route: "/routes",
        },
        {
            id: "add-order",
            title: "Add Order",
            icon: "package",
            route: "/add-order",
        },
        {
            id: "logout",
            title: "Logout",
            icon: "logout",
            onPress: handleLogout,
            isDestructive: true,
        },
    ];
    const navigation = useNavigationContainerRef();

    const handleNavigation = (route?: Href, onPress?: () => void) => {
        if (route) router.push(route);
        if (onPress) onPress();
    };
    const closeDrawer = () => {
        navigation.dispatch({ type: "TOGGLE_DRAWER" });
    };
    return (
        <ScrollView style={styles.container}>
            <View style={styles.profileSection}>
                <Pressable style={styles.closeButton} onPress={closeDrawer}>
                    <Icon name="close" size={24} color={lightTheme.theme.white} />
                </Pressable>
                <View style={styles.avatarWrapper}>
                    <Image
                        style={styles.avatar}
                        source={
                            userData?.avatar
                                ? {
                                      uri:
                                          BASE_URL +
                                          userData.avatar.file_path +
                                          userData.avatar.file_name,
                                  }
                                : require("@/src/assets/avatar.png")
                        }
                    />
                </View>
                <Text style={styles.userName}>
                    {`${userData?.first_name ?? ""} ${userData?.last_name ?? ""}`.trim() ||
                        "Courier"}
                </Text>
                {userData?.email && <Text style={styles.userEmail}>{userData.email}</Text>}
            </View>

            <View style={styles.menuSection}>
                {menuItems.map((item) => (
                    <Pressable
                        key={item.id}
                        style={[styles.menuItem, item.isDestructive && styles.menuItemDestructive]}
                        onPress={() => {
                            handleNavigation(item.route, item.onPress);
                            closeDrawer();
                        }}
                    >
                        <Icon
                            name={item.icon}
                            size={24}
                            color={
                                item.isDestructive ? lightTheme.theme.danger : lightTheme.theme.text
                            }
                            style={styles.menuIcon}
                        />
                        <Text
                            style={[
                                styles.menuText,
                                item.isDestructive && styles.menuTextDestructive,
                            ]}
                        >
                            {item.title}
                        </Text>
                    </Pressable>
                ))}
            </View>
        </ScrollView>
    );
}

export default function AuthenticatedLayout() {
    const courierStore = useCourierStore();
    const { fetchSettings, fetchCourierDetails } = courierStore;

    useEffect(() => {
        fetchSettings();
        fetchCourierDetails();
    }, []);

    return (
        <LocationProvider>
            <Drawer
                drawerContent={CustomDrawerContent}
                screenOptions={{
                    headerStyle: {
                        backgroundColor: lightTheme.theme.primary,
                        borderBottomColor: "transparent",
                    },
                    headerTintColor: lightTheme.theme.white,
                }}
            >
                <Drawer.Screen
                    name="index"
                    options={{
                        drawerLabel: "Home",
                        title: "Home",
                        headerShown: false,
                    }}
                />
                <Drawer.Screen
                    name="profile"
                    options={{
                        drawerLabel: "Profile",
                        title: "Profile",
                        headerShown: true,
                    }}
                />
                <Drawer.Screen
                    name="routes"
                    options={{
                        drawerLabel: "Routes",
                        title: "Routes",
                        headerShown: false,
                    }}
                />
                <Drawer.Screen
                    name="add-order"
                    options={{
                        drawerLabel: "Add Order",
                        title: "Add Order",
                        headerShown: true,
                    }}
                />
            </Drawer>
        </LocationProvider>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.theme.white },
    profileSection: {
        backgroundColor: lightTheme.theme.primary,
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        alignItems: "center",
    },
    closeButton: { position: "absolute", top: 50, right: 20, padding: 5 },
    avatarWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        overflow: "hidden",
        marginBottom: 15,
        borderWidth: 3,
        borderColor: lightTheme.theme.white,
    },
    avatar: { width: 80, height: 80 },
    userName: {
        fontSize: 18,
        fontWeight: "bold",
        color: lightTheme.theme.white,
        marginBottom: 5,
    },
    userEmail: { fontSize: 14, color: lightTheme.theme.white, opacity: 0.8 },
    menuSection: { paddingTop: 20 },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: lightTheme.theme.border,
    },
    menuItemDestructive: { marginTop: 10 },
    menuIcon: { marginRight: 15 },
    menuText: { fontSize: 16, color: lightTheme.theme.text },
    menuTextDestructive: { color: lightTheme.theme.danger },
});

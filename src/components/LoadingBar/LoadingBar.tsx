import { lightTheme } from "@/src/utils/theme";
import LottieView from "lottie-react-native";
import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface LoadingBarProps {
    onRefresh?: () => void;
}

const LoadingBar: React.FC<LoadingBarProps> = ({ onRefresh }) => {
    const insets = useSafeAreaInsets();
    return (
        <Pressable
            style={[styles.barWrapper, { bottom: insets.bottom + 20 }]}
            onPress={onRefresh}
            android_ripple={{ color: "rgba(255,255,255,0.2)" }}
        >
            <Text style={styles.barText}>Waiting for route assignment...</Text>
            <LottieView
                source={require("@/src/assets/loading-white.json")}
                autoPlay
                loop
                style={styles.loading}
            />
        </Pressable>
    );
};

const styles = StyleSheet.create({
    barWrapper: {
        backgroundColor: lightTheme.theme.secondary,
        width: "90%",
        height: 73,
        borderRadius: 40,
        position: "absolute",
        zIndex: 9999,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        alignSelf: "center",
        paddingLeft: 25,
    },
    barText: {
        color: "#fff",
        fontWeight: "bold",
        flex: 1,
    },
    loading: {
        width: 130,
        height: 130,
        right: -30,
    },
});

export default LoadingBar;

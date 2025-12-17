import { ActivityIndicator, StyleSheet, View } from "react-native";

export const LoadingOverlay = () => (
    <View
        style={{
            ...StyleSheet.absoluteFillObject,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
        }}
    >
        <ActivityIndicator size="large" color="#fff" />
    </View>
);

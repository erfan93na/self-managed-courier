import { StatusBar } from "expo-status-bar";
import LottieView from "lottie-react-native";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lightTheme } from "../../utils/theme";

export default function SplashScreen() {
    const { bottom } = useSafeAreaInsets();
    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <Image
                source={require("@/src/assets/logo.png")}
                style={styles.logo}
                resizeMode="contain"
            />

            <View style={[styles.footer, { bottom: bottom + 40 }]}>
                <LottieView
                    source={require("@/src/assets/loading-white.json")}
                    autoPlay
                    loop
                    style={{ width: 230, height: 230 }}
                />
                <Text style={styles.footerText}>Powered by TrendPlus</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.theme.primary,
        alignItems: "center",
    },
    logo: {
        width: 350,
        height: 150,
        marginTop: 200,
    },
    footer: {
        position: "absolute",
        alignItems: "center",
    },
    footerText: {
        marginTop: -20,
        color: "white",
    },
});

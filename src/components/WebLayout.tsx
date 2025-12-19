import { Platform, useWindowDimensions, View } from "react-native";
import { lightTheme } from "../utils/theme";

export function WebLayout({ children }: { children: React.ReactNode }) {
    const { height: windowHeight } = useWindowDimensions();

    if (Platform.OS !== "web") {
        return <>{children}</>;
    }

    return (
        <View
            style={{
                flex: 1,
                minHeight: windowHeight,
                alignItems: "center",
                justifyContent: "center",
                backgroundImage: `linear-gradient(120deg, #ffffff, ${lightTheme.theme.primary}, #ffffff)`,
                backgroundSize: "400% 400%",
                //@ts-ignore
                animation: "gradientMove 30s ease infinite",
            }}
        >
            <View
                style={{
                    width: "100%",
                    maxWidth: 420,
                    minHeight: windowHeight,
                    backgroundColor: "#ffffff",
                    overflow: "hidden",
                }}
            >
                {children}
            </View>

            <style>
                {`
                @keyframes gradientMove {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                `}
            </style>
        </View>
    );
}

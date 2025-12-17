import { ConfigContext, ExpoConfig } from "@expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
    ...config,
    name: "EcolosCourier",
    slug: "ecolos-courier",
    version: "1.0.0",
    orientation: "portrait",
    scheme: "ecoloscourier",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,

    ios: {
        supportsTablet: true,
    },
    icon: "./src/assets/app-logo.png",

    android: {
        package: "com.trendplus.ecoloscourier",
        edgeToEdgeEnabled: true,
        predictiveBackGestureEnabled: false,
    },

    web: {
        output: "static",
        favicon: "./src/assets/app-logo.png",
    },

    plugins: [
        "expo-router",
        [
            "expo-splash-screen",
            {
                imageWidth: 200,
                resizeMode: "contain",
                backgroundColor: "#004AAD",
                image: "./src/assets/logo.png",
                dark: {
                    image: "./src/assets/logo.png",
                    backgroundColor: "#004AAD",
                },
            },
        ],
        "@rnmapbox/maps",
        //   [
        //   "@rnmapbox/maps",
        //   {
        //     RNMapboxMapsDownloadToken: process.env.EXPO_PUBLIC_MAPBOX_SECRET_TOKEN,
        //   },
        // ],
    ],

    experiments: {
        typedRoutes: true,
        reactCompiler: true,
    },
});

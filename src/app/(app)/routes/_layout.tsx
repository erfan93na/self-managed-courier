import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function Layout() {
    return (
        <>
            <StatusBar />
            <Stack>
                <Stack.Screen name="index" />
                <Stack.Screen name="[routeId]" />
            </Stack>
        </>
    );
}

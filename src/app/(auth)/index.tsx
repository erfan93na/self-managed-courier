import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";

import Button from "@/src/components/Button";
import { useAuthStore } from "@/src/stores/useAuthStore";
import { lightTheme } from "@/src/utils/theme";
import { Toast } from "toastify-react-native";
import { useRouter } from "expo-router";

const LoginScreen = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [hidePassword, setHidePassword] = useState(true);

    const router = useRouter();

    const { signIn, error, isLoading, session } = useAuthStore();

    // Automatically navigate when logged in
    useEffect(() => {
        if (session) router.replace("/(app)");
    }, [session, router]);

    // Show toast when error changes
    useEffect(() => {
        if (error) Toast.error(error);
    }, [error]);

    return (
        <ScrollView style={styles.container}>
            <Image
                source={require("@/src/assets/logo.png")}
                style={styles.logo}
                contentFit="contain"
            />

            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="white"
                    value={username}
                    onChangeText={setUsername}
                />

                <View style={styles.passwordWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="white"
                        secureTextEntry={hidePassword}
                        value={password}
                        onChangeText={setPassword}
                    />
                    <MaterialCommunityIcons
                        name={hidePassword ? "eye-off-outline" : "eye-outline"}
                        size={25}
                        color="#dedede"
                        style={styles.eyeIcon}
                        onPress={() => setHidePassword(!hidePassword)}
                    />
                </View>

                <Button
                    text={isLoading ? "Logging in..." : "Login"}
                    onPress={() => signIn({ username, password })}
                    width="90%"
                    style={{
                        marginTop: 30,
                        backgroundColor: lightTheme.theme.secondary,
                    }}
                    disabled={!username || !password}
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: lightTheme.theme.primary,
        flex: 1,
    },
    inputWrapper: { alignItems: "center" },
    logo: {
        width: 256,
        height: 114,
        alignSelf: "center",
        marginTop: 180,
        marginBottom: 30,
    },
    input: {
        width: "90%",
        height: 53,
        borderWidth: 1,
        borderColor: "#dedede",
        borderRadius: 27,
        paddingLeft: 20,
        color: "white",
        marginVertical: 5,
    },
    passwordWrapper: {
        width: "100%",
        alignItems: "center",
        marginTop: 10,
        justifyContent: "center",
    },
    eyeIcon: { position: "absolute", right: "10%" },
});

export default LoginScreen;

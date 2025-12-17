import { Redirect } from "expo-router";
import { useAuthStore } from "../stores/useAuthStore";

export default function Index() {
    const { session } = useAuthStore();
    return <Redirect href={session ? "/home" : "/login"} />;
}

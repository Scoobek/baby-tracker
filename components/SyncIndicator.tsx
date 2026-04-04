import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useSyncStatus } from "../hooks/useSyncStatus";

export default function SyncIndicator() {
    const { status } = useSyncStatus();
    const spin = useRef(new Animated.Value(0)).current;
    const anim = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
        if (status === "syncing") {
            anim.current = Animated.loop(
                Animated.timing(spin, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            anim.current.start();
        } else {
            anim.current?.stop();
            spin.setValue(0);
        }
    }, [status]);

    const rotate = spin.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    const icon = status === "synced" ? "✓" : status === "error" ? "✕" : "↻";
    const color =
        status === "synced"
            ? "#4CAF50"
            : status === "error"
            ? "#F44336"
            : "#9E9E9E";

    return (
        <View style={styles.container}>
            <Animated.Text
                style={[
                    styles.icon,
                    { color },
                    status === "syncing" && { transform: [{ rotate }] },
                ]}
            >
                {icon}
            </Animated.Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginRight: 12, justifyContent: "center" },
    icon: { fontSize: 16, fontWeight: "bold" },
});

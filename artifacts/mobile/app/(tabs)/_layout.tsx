import { BlurView } from "expo-blur";
import { Tabs, useRouter, type Href } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useAuth } from "@clerk/expo";
import { DogShutter } from "@/components/DogShutter";
import { useScan } from "@/context/ScanContext";

const LEFT_TABS = [
  { name: "index", icon: "home" as const, label: "Home" },
  { name: "collection", icon: "grid" as const, label: "Dex" },
];
const RIGHT_TABS = [
  { name: "leaderboard", icon: "award" as const, label: "Rank" },
  { name: "medals", icon: "user" as const, label: "Profile" },
];

const TAB_HREFS: Record<string, Href> = {
  index: "/(tabs)",
  collection: "/(tabs)/collection",
  leaderboard: "/(tabs)/leaderboard",
  medals: "/(tabs)/medals",
};

const SHUTTER_SIZE = 68;
const BAR_HEIGHT = 62;

function TabItem({
  routeName,
  icon,
  label,
  active,
  onPress,
}: {
  routeName: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  function handlePress() {
    scale.value = withSpring(0.88, { damping: 14, stiffness: 380 }, () => {
      scale.value = withSpring(1, { damping: 12, stiffness: 300 });
    });
    onPress();
  }

  return (
    <Pressable style={styles.tabItem} onPress={handlePress} hitSlop={8}>
      <Animated.View style={[styles.tabInner, animStyle]}>
        <Feather
          name={icon}
          size={21}
          color={active ? "#1A3A8F" : "rgba(0,0,0,0.35)"}
        />
        <Text
          style={[
            styles.tabLabel,
            { color: active ? "#1A3A8F" : "rgba(0,0,0,0.35)" },
          ]}
        >
          {label}
        </Text>
        {active && <View style={styles.activeDot} />}
      </Animated.View>
    </Pressable>
  );
}

function DoggoTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { openCameraScan, isScanning } = useScan();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const shutterScale = useSharedValue(1);

  const shutterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  function handleShutterPress() {
    shutterScale.value = withSpring(0.85, { damping: 10, stiffness: 400 }, () => {
      shutterScale.value = withSpring(1, { damping: 12, stiffness: 280 });
    });
    if (!isSignedIn) {
      router.push("/(auth)/sign-in");
      return;
    }
    openCameraScan();
  }

  const PROTECTED_TABS = ["leaderboard", "medals"];

  const goTo = useCallback(
    (routeName: string) => {
      if (PROTECTED_TABS.includes(routeName) && !isSignedIn) {
        router.push("/(auth)/sign-in");
        return;
      }
      // Use Expo Router's file paths instead of the raw React Navigation
      // route name. This keeps custom tab buttons working with Expo Router's
      // grouped `(tabs)` routes and avoids "route was not handled" warnings.
      const href = TAB_HREFS[routeName];
      if (href) {
        router.navigate(href);
      }
    },
    [isSignedIn, router],
  );

  function isActive(routeName: string) {
    return state.routes[state.index]?.name === routeName;
  }

  const bottomPad = insets.bottom > 0 ? insets.bottom : 12;

  return (
    <View
      style={[styles.wrapper, { paddingBottom: bottomPad }]}
      pointerEvents="box-none"
    >
      {/* Dog shutter — floats above the bar */}
      <Animated.View style={[styles.shutterWrap, shutterStyle]} pointerEvents="box-none">
        <Pressable
          onPress={handleShutterPress}
          disabled={isScanning}
          accessibilityRole="button"
          accessibilityLabel="Open camera to scan a dog"
          testID="scan-shutter"
          style={({ pressed }) => [
            styles.shutterHit,
            pressed && { opacity: 0.85 },
          ]}
        >
          <DogShutter size={SHUTTER_SIZE} shadow />
        </Pressable>
      </Animated.View>

      {/* Floating glass bar */}
      <BlurView intensity={72} tint="extraLight" style={styles.bar}>
        {/* Subtle top highlight on the bar */}
        <View style={styles.barHighlight} />

        <View style={styles.barInner}>
          {LEFT_TABS.map((t) => (
            <TabItem
              key={t.name}
              routeName={t.name}
              icon={t.icon}
              label={t.label}
              active={isActive(t.name)}
              onPress={() => goTo(t.name)}
            />
          ))}

          {/* Spacer under the dog shutter */}
          <View style={{ width: SHUTTER_SIZE + 8 }} />

          {RIGHT_TABS.map((t) => (
            <TabItem
              key={t.name}
              routeName={t.name}
              icon={t.icon}
              label={t.label}
              active={isActive(t.name)}
              onPress={() => goTo(t.name)}
            />
          ))}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    alignItems: "center",
    pointerEvents: "box-none" as any,
  },
  shutterWrap: {
    position: "absolute",
    top: -(SHUTTER_SIZE / 2) - 6,
    alignSelf: "center",
    zIndex: 20,
  },
  shutterHit: {
    borderRadius: SHUTTER_SIZE / 2,
  },
  bar: {
    width: "100%",
    height: BAR_HEIGHT,
    borderRadius: 36,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    backgroundColor: "rgba(255,255,255,0.78)",
    shadowColor: "#4BB8FA",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -4 },
    elevation: 20,
  },
  barHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  barInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  tabInner: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tabLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#1A3A8F",
    marginTop: 1,
  },
});

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props: any) => <DoggoTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        lazy: true,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="collection" />
      <Tabs.Screen name="leaderboard" />
      <Tabs.Screen name="medals" />
    </Tabs>
  );
}

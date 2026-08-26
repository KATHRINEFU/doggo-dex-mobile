import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const shutterArtwork = require("../assets/images/dog-shutter-icon.png");

interface DogShutterProps {
  size?: number;
  shadow?: boolean;
}

/**
 * Approved dog-themed camera shutter artwork, shared with the App Store
 * screenshots and marketing assets.
 */
export function DogShutter({ size = 60, shadow = false }: DogShutterProps) {
  const colors = useColors();

  return (
    <View
      accessible={false}
      style={[
        styles.shell,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          shadowColor: colors.accentForeground,
          shadowOpacity: shadow ? 0.32 : 0,
          shadowRadius: shadow ? 12 : 0,
          shadowOffset: shadow ? { width: 0, height: 6 } : { width: 0, height: 0 },
          elevation: shadow ? 10 : 0,
        },
      ]}
    >
      <Image source={shutterArtwork} style={styles.artwork} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignItems: "center",
    justifyContent: "center",
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  artwork: {
    width: "100%",
    height: "100%",
  },
});
import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

interface DogShutterProps {
  size?: number;
  shadow?: boolean;
}

/**
 * Dog-themed camera shutter:
 * a six-blade aperture frames a small original dog-nose mark.
 * Keeping this as vector artwork keeps it crisp at every device scale.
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
          backgroundColor: colors.accent,
          shadowColor: colors.accentForeground,
          shadowOpacity: shadow ? 0.32 : 0,
          shadowRadius: shadow ? 12 : 0,
          shadowOffset: shadow ? { width: 0, height: 6 } : { width: 0, height: 0 },
          elevation: shadow ? 10 : 0,
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Circle
          cx="50"
          cy="50"
          r="46"
          fill={colors.accent}
          stroke={colors.accentForeground}
          strokeWidth="3"
        />
        <Circle
          cx="50"
          cy="50"
          r="37"
          fill={colors.card}
          stroke={colors.card}
          strokeWidth="3"
        />

        <G fill={colors.accent}>
          <Path d="M50 14c7 0 13.5 3.5 17.4 9.3L57 44.4c-2-1.1-4.4-1.8-7-1.8s-5 .7-7 1.8L32.6 23.3C36.5 17.5 43 14 50 14Z" />
          <Path d="M86 50c0 7-3.5 13.5-9.3 17.4L55.6 57c1.1-2 1.8-4.4 1.8-7s-.7-5-1.8-7l21.1-10.4C82.5 36.5 86 43 86 50Z" transform="rotate(60 50 50)" />
          <Path d="M86 50c0 7-3.5 13.5-9.3 17.4L55.6 57c1.1-2 1.8-4.4 1.8-7s-.7-5-1.8-7l21.1-10.4C82.5 36.5 86 43 86 50Z" transform="rotate(120 50 50)" />
          <Path d="M86 50c0 7-3.5 13.5-9.3 17.4L55.6 57c1.1-2 1.8-4.4 1.8-7s-.7-5-1.8-7l21.1-10.4C82.5 36.5 86 43 86 50Z" transform="rotate(180 50 50)" />
          <Path d="M86 50c0 7-3.5 13.5-9.3 17.4L55.6 57c1.1-2 1.8-4.4 1.8-7s-.7-5-1.8-7l21.1-10.4C82.5 36.5 86 43 86 50Z" transform="rotate(240 50 50)" />
          <Path d="M86 50c0 7-3.5 13.5-9.3 17.4L55.6 57c1.1-2 1.8-4.4 1.8-7s-.7-5-1.8-7l21.1-10.4C82.5 36.5 86 43 86 50Z" transform="rotate(300 50 50)" />
        </G>

        <Circle cx="50" cy="50" r="16" fill={colors.accentForeground} />
        <Path
          d="M39.2 48.5c-1.7-4.1.8-8.7 5.1-8.7 2 0 3.8.9 5.7 2.7 1.9-1.8 3.7-2.7 5.7-2.7 4.3 0 6.8 4.6 5.1 8.7l-1.8 4.4c-1.3 3.1-4.3 5.1-7.7 5.1h-2.6c-3.4 0-6.4-2-7.7-5.1l-1.8-4.4Z"
          fill={colors.accent}
        />
        <Circle cx="45.5" cy="49" r="1.7" fill={colors.accentForeground} />
        <Circle cx="54.5" cy="49" r="1.7" fill={colors.accentForeground} />
        <Path
          d="M47.2 53.2c1.8-1.5 3.8-1.5 5.6 0-1 2.2-4.6 2.2-5.6 0Z"
          fill={colors.card}
        />
        <Path
          d="M50 55.2v2.1M45.8 58c1.5 1.7 2.9 2.3 4.2 2.3s2.7-.6 4.2-2.3"
          stroke={colors.card}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </Svg>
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
});
import React, { useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Line, Path } from "react-native-svg";
import { COLORS } from "./theme";

export function SignaturePad({
  paths,
  onChangePaths,
}: {
  paths: string[];
  onChangePaths: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const [currentPath, setCurrentPath] = useState<string>("");
  const currentRef = useRef<string>("");

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const d = `M ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
        currentRef.current = d;
        setCurrentPath(d);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const next = `${currentRef.current} L ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
        currentRef.current = next;
        setCurrentPath(next);
      },
      onPanResponderRelease: () => {
        if (currentRef.current) {
          const finished = currentRef.current;
          onChangePaths((prev) => [...prev, finished]);
        }
        currentRef.current = "";
        setCurrentPath("");
      },
    }),
  ).current;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={styles.label}>Customer signature</Text>
        <Pressable
          onPress={() => {
            onChangePaths([]);
            setCurrentPath("");
          }}
          hitSlop={8}
          style={styles.clearBtn}
        >
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>

      <View style={styles.canvas} {...panResponder.panHandlers}>
        <Svg width="100%" height="100%" viewBox="0 0 320 132">
          <Line
            x1={20}
            y1={104}
            x2={300}
            y2={104}
            stroke="#CBD5E1"
            strokeWidth={1.2}
            strokeDasharray="4 4"
          />
          {paths.map((d, idx) => (
            <Path
              key={`${idx}-${d.slice(0, 12)}`}
              d={d}
              stroke="#0F172A"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          {currentPath ? (
            <Path
              d={currentPath}
              stroke="#0F172A"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
        </Svg>
        {paths.length === 0 && !currentPath ? (
          <Text pointerEvents="none" style={styles.placeholder}>
            Sign with finger here
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontSize: 13, fontWeight: "700", color: COLORS.slate800 },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.slate100,
  },
  clearText: { fontSize: 12, fontWeight: "700", color: COLORS.slate600 },
  canvas: {
    height: 136,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholder: {
    position: "absolute",
    fontSize: 13,
    fontWeight: "600",
    color: "#94A3B8",
  },
});

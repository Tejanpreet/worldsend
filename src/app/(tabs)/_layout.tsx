import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, { active: IconName; inactive: IconName }> = {
  index: { active: "wallet", inactive: "wallet-outline" },
  send: { active: "paper-plane", inactive: "paper-plane-outline" },
  recipients: { active: "people", inactive: "people-outline" },
  history: { active: "time", inactive: "time-outline" },
  profile: { active: "person", inactive: "person-outline" },
};

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8); // always at least a little space

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: "#0F766E",
        tabBarInactiveTintColor: "#52626D",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#D5DEE4",
          height: 58 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ color, size, focused }) => {
          const icon = tabIcons[route.name];
          return (
            <Ionicons
              name={focused ? icon.active : icon.inactive}
              size={size}
              color={typeof color === "string" ? color : undefined}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Wallet" }} />
      <Tabs.Screen name="send" options={{ title: "Send" }} />
      <Tabs.Screen name="recipients" options={{ title: "Recipients" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

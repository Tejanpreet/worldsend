import { Tabs } from "expo-router";
import { Text } from "react-native";

const tabIcons: Record<string, string> = {
  index: "▣",
  send: "➤",
  recipients: "♙",
  history: "◷",
  profile: "●",
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: "#0F766E",
        tabBarInactiveTintColor: "#52626D",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#D5DEE4",
          minHeight: 60,
          paddingTop: 5,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size }}>{tabIcons[route.name]}</Text>
        ),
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

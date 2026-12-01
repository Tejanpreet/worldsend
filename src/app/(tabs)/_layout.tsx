/**
 * Tab Bar Layout — 5 Signed-In Tabs.
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Reference: Sections 1.2, 1.4 & B.1/B.2
 *
 * What to build:
 * - Configure the 5 tabs: Wallet (`index`), Send (`send`), Recipients (`recipients`),
 *   History (`history`), and Profile (`profile`).
 * - Every tab must display BOTH an icon and a visible word label (Section B.2).
 * - Apply design system colours: Teal `#0F766E` for active tab, White `#FFFFFF` tab bar,
 *   Mist `#D5DEE4` top border.
 */

import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#0F766E",
        tabBarInactiveTintColor: "#52626D",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Wallet" }} />
      <Tabs.Screen name="send" options={{ title: "Send" }} />
      <Tabs.Screen name="recipients" options={{ title: "Recipients" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

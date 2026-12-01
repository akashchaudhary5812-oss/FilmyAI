import { Tabs } from "expo-router";
import { colors } from "../../constants/theme";

const label = (text) => ({ title: text });

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, headerShadowVisible: false, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border }, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontWeight: "700", fontSize: 11 } }}>
      <Tabs.Screen name="dashboard" options={label("Dashboard")} />
      <Tabs.Screen name="history" options={label("Film history")} />
      <Tabs.Screen name="upload" options={label("Upload")} />
    </Tabs>
  );
}

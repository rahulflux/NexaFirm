import React from "react";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

const metrics = [
  { label: "Active clients", value: "248", tint: "#EAF0FF" },
  { label: "Open engagements", value: "36", tint: "#F1ECFF" },
  { label: "Pending tasks", value: "19", tint: "#FFF3E3" },
  { label: "Outstanding", value: "रु 8.4L", tint: "#E9F7F0" },
];

const modules = [
  "Client management",
  "Audit & engagements",
  "Document centre",
  "Accounting",
  "Tax & compliance",
  "Billing & invoices",
  "People & access",
  "Analytics & reports",
];

export default function App() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FB" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandMark}><Text style={styles.brandLetter}>N</Text></View>
          <View style={styles.brandCopy}>
            <Text style={styles.brand}>NexaFirm</Text>
            <Text style={styles.subtitle}>FIRM OPERATIONS</Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarText}>NF</Text></View>
        </View>
        <View style={styles.greeting}>
          <Text style={styles.kicker}>YOUR WORKSPACE</Text>
          <Text style={styles.heading}>Good afternoon.</Text>
          <Text style={styles.muted}>A clear view of your firm, wherever you work.</Text>
        </View>
        <View style={styles.demoNotice}>
          <Text style={styles.demoText}>PREVIEW BUILD · SAMPLE DATA ONLY</Text>
        </View>
        <View style={styles.metrics}>
          {metrics.map((metric) => (
            <View key={metric.label} style={styles.metricCard}>
              <View style={[styles.metricDot, { backgroundColor: metric.tint }]} />
              <Text style={styles.metricValue}>{metric.value}</Text>
              <Text style={styles.metricLabel}>{metric.label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.sectionTitle}>Platform modules</Text>
        <View style={styles.moduleList}>
          {modules.map((module, index) => (
            <View key={module} style={styles.moduleCard}>
              <View style={styles.moduleNumber}><Text style={styles.moduleNumberText}>{String(index + 1).padStart(2, "0")}</Text></View>
              <Text style={styles.moduleName}>{module}</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          ))}
        </View>
        <Text style={styles.footer}>NexaFirm · Mobile foundation v0.1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F7FB" },
  page: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 34 },
  brandMark: { width: 38, height: 38, borderRadius: 11, backgroundColor: "#586EE7", alignItems: "center", justifyContent: "center" },
  brandLetter: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  brandCopy: { marginLeft: 10, flex: 1 },
  brand: { color: "#182338", fontSize: 17, fontWeight: "800" },
  subtitle: { color: "#8A96A9", fontSize: 8, letterSpacing: 1.5, marginTop: 2 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#DFE7F6", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#344B70", fontWeight: "800", fontSize: 10 },
  greeting: { marginBottom: 18 },
  kicker: { color: "#8995A8", fontSize: 9, fontWeight: "800", letterSpacing: 1.5, marginBottom: 8 },
  heading: { color: "#182338", fontSize: 27, fontWeight: "800", letterSpacing: -0.7 },
  muted: { color: "#8490A3", fontSize: 12, marginTop: 7 },
  demoNotice: { borderRadius: 7, backgroundColor: "#FFF3DB", padding: 10, marginBottom: 15 },
  demoText: { color: "#956B24", fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  metrics: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  metricCard: { width: "48.2%", backgroundColor: "#FFFFFF", borderRadius: 11, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: "#E9EDF3" },
  metricDot: { width: 9, height: 9, borderRadius: 5, marginBottom: 13 },
  metricValue: { color: "#1C293D", fontSize: 24, fontWeight: "800" },
  metricLabel: { color: "#8995A8", fontSize: 10, marginTop: 5 },
  sectionTitle: { color: "#1D293D", fontSize: 15, fontWeight: "800", marginTop: 18, marginBottom: 12 },
  moduleList: { gap: 8 },
  moduleCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E9EDF3", borderRadius: 9, padding: 13 },
  moduleNumber: { width: 31, height: 31, borderRadius: 8, backgroundColor: "#EDF1FF", alignItems: "center", justifyContent: "center" },
  moduleNumberText: { color: "#5B70DE", fontSize: 9, fontWeight: "800" },
  moduleName: { color: "#354156", fontSize: 11, fontWeight: "700", marginLeft: 11, flex: 1 },
  arrow: { color: "#A4ADBC", fontSize: 22 },
  footer: { color: "#A1AABB", textAlign: "center", fontSize: 9, marginTop: 25 },
});
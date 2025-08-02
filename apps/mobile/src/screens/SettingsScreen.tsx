import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Text, Switch } from "react-native";
import { Card, Button, Alert } from "@zam-app/ui";
import { notificationService } from "../services/notificationService";
import { NotificationPreferences } from "@zam-app/shared";

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [trafficAlerts, setTrafficAlerts] = useState(true);
  const [reportUpdates, setReportUpdates] = useState(true);
  const [routeUpdates, setRouteUpdates] = useState(true);
  const [highAccuracy, setHighAccuracy] = useState(false);
  const [autoReroute, setAutoReroute] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNotificationPreferences();
  }, []);

  const loadNotificationPreferences = async () => {
    const prefs = await notificationService.getNotificationPreferences();
    setNotifications(prefs.enabled);
    setTrafficAlerts(prefs.trafficAlerts);
    setReportUpdates(prefs.reportUpdates);
    setRouteUpdates(prefs.routeUpdates);
  };

  const handleNotificationToggle = async (value: boolean) => {
    setNotifications(value);
    const prefs = await notificationService.getNotificationPreferences();
    await notificationService.saveNotificationPreferences({
      ...prefs,
      enabled: value,
    });

    if (value) {
      // Re-register for notifications
      await notificationService.registerForPushNotifications();
    }
  };

  const handleNotificationPreferenceChange = async (
    key: keyof NotificationPreferences,
    value: boolean
  ) => {
    const prefs = await notificationService.getNotificationPreferences();
    await notificationService.saveNotificationPreferences({
      ...prefs,
      [key]: value,
    });
  };

  const handleClearCache = () => {
    // In a real app, this would clear actual cache
    Alert.alert("Success", "Cache cleared successfully", [{ text: "OK" }]);
  };

  const handleTestNotification = async () => {
    setLoading(true);
    try {
      await notificationService.scheduleLocalNotification({
        title: "Test Notification 🚗",
        body: "This is a test notification from ZAM Traffic Predictor",
        data: {
          type: "general",
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      Alert.alert("Error", "Failed to send test notification", [
        { text: "OK" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAbout = () => {
    Alert.alert(
      "About ZAM",
      "ZAM - Traffic Predictor v1.0.0\n\nAI-powered traffic prediction and route optimization app.\n\n© 2024 ZAM App",
      [{ text: "OK" }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Push Notifications</Text>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Enable Notifications</Text>
            <Text style={styles.settingDescription}>
              Receive important traffic alerts and updates
            </Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
            thumbColor={notifications ? "#3b82f6" : "#f3f4f6"}
          />
        </View>

        {notifications && (
          <>
            <View style={styles.setting}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Traffic Alerts</Text>
                <Text style={styles.settingDescription}>
                  Get notified about traffic jams in your area
                </Text>
              </View>
              <Switch
                value={trafficAlerts}
                onValueChange={(value) => {
                  setTrafficAlerts(value);
                  handleNotificationPreferenceChange("trafficAlerts", value);
                }}
                trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
                thumbColor={trafficAlerts ? "#3b82f6" : "#f3f4f6"}
              />
            </View>

            <View style={styles.setting}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Report Updates</Text>
                <Text style={styles.settingDescription}>
                  Updates on your submitted reports
                </Text>
              </View>
              <Switch
                value={reportUpdates}
                onValueChange={(value) => {
                  setReportUpdates(value);
                  handleNotificationPreferenceChange("reportUpdates", value);
                }}
                trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
                thumbColor={reportUpdates ? "#3b82f6" : "#f3f4f6"}
              />
            </View>

            <View style={styles.setting}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Route Updates</Text>
                <Text style={styles.settingDescription}>
                  Traffic changes on your frequent routes
                </Text>
              </View>
              <Switch
                value={routeUpdates}
                onValueChange={(value) => {
                  setRouteUpdates(value);
                  handleNotificationPreferenceChange("routeUpdates", value);
                }}
                trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
                thumbColor={routeUpdates ? "#3b82f6" : "#f3f4f6"}
              />
            </View>
          </>
        )}

        <Button
          title="Test Notification"
          onPress={handleTestNotification}
          variant="secondary"
          style={styles.button}
          loading={loading}
          disabled={!notifications}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Navigation</Text>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>High Accuracy Mode</Text>
            <Text style={styles.settingDescription}>
              Uses more battery for precise location
            </Text>
          </View>
          <Switch
            value={highAccuracy}
            onValueChange={setHighAccuracy}
            trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
            thumbColor={highAccuracy ? "#3b82f6" : "#f3f4f6"}
          />
        </View>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Auto Reroute</Text>
            <Text style={styles.settingDescription}>
              Automatically find better routes
            </Text>
          </View>
          <Switch
            value={autoReroute}
            onValueChange={setAutoReroute}
            trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
            thumbColor={autoReroute ? "#3b82f6" : "#f3f4f6"}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Data & Storage</Text>

        <Button
          title="Clear Cache"
          onPress={handleClearCache}
          variant="secondary"
          style={styles.button}
        />

        <Text style={styles.cacheInfo}>Cache size: ~12.5 MB</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>

        <Button
          title="About ZAM"
          onPress={handleAbout}
          variant="secondary"
          style={styles.button}
        />

        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>Version 1.0.0</Text>
          <Text style={styles.versionText}>Build 100</Text>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  card: {
    margin: 16,
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 16,
  },
  setting: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1f2937",
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: "#6b7280",
  },
  button: {
    marginBottom: 8,
    marginTop: 16,
  },
  cacheInfo: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 8,
  },
  versionInfo: {
    alignItems: "center",
    marginTop: 16,
  },
  versionText: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 4,
  },
});

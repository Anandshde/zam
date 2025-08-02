import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Text, Alert } from "react-native";
import * as Location from "expo-location";
import { Button, Input, Select, Card } from "@zam-app/ui";
import { ReportType, GeoLocation, CreateReportRequest } from "@zam-app/shared";
import { useApi } from "../contexts/ApiContext";

const reportTypes: { label: string; value: ReportType }[] = [
  { label: "Accident", value: "accident" },
  { label: "Construction", value: "construction" },
  { label: "Congestion", value: "congestion" },
  { label: "Road Closure", value: "road_closure" },
  { label: "Weather", value: "weather" },
  { label: "Event", value: "event" },
  { label: "Other", value: "other" },
];

const severityLevels = [
  { label: "Low", value: "low" },
  { label: "Moderate", value: "moderate" },
  { label: "High", value: "high" },
  { label: "Severe", value: "severe" },
];

export default function ReportScreen() {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [type, setType] = useState<ReportType>("congestion");
  const [severity, setSeverity] = useState<
    "low" | "moderate" | "high" | "severe"
  >("moderate");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const { submitReport } = useApi();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation({
          lat: currentLocation.coords.latitude,
          lng: currentLocation.coords.longitude,
        });
      }
    })();
  }, []);

  const handleSubmit = async () => {
    if (!location) {
      Alert.alert("Error", "Location is required to submit a report");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Error", "Please provide a description");
      return;
    }

    setLoading(true);
    try {
      const report: CreateReportRequest = {
        location,
        type,
        severity,
        description: description.trim(),
      };

      await submitReport(report);

      Alert.alert(
        "Success",
        "Your traffic report has been submitted successfully!",
        [
          {
            text: "OK",
            onPress: () => {
              // Reset form
              setDescription("");
              setType("congestion");
              setSeverity("moderate");
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.title}>Report Traffic Incident</Text>
        <Text style={styles.subtitle}>
          Help other drivers by reporting traffic conditions
        </Text>

        <View style={styles.form}>
          <Select
            label="Type of Incident"
            options={reportTypes}
            value={type}
            onValueChange={(value) => setType(value as ReportType)}
          />

          <Select
            label="Severity"
            options={severityLevels}
            value={severity}
            onValueChange={(value) => setSeverity(value as any)}
          />

          <Input
            label="Description"
            placeholder="Describe the traffic situation..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          {location ? (
            <View style={styles.locationInfo}>
              <Text style={styles.locationLabel}>📍 Current Location</Text>
              <Text style={styles.locationText}>
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </Text>
            </View>
          ) : (
            <Text style={styles.noLocation}>⚠️ Location not available</Text>
          )}

          <Button
            title="Submit Report"
            onPress={handleSubmit}
            loading={loading}
            disabled={!location || !description.trim()}
            style={styles.submitButton}
          />
        </View>
      </Card>

      <Card style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Tips for Reporting</Text>
        <Text style={styles.tip}>• Be specific about the location</Text>
        <Text style={styles.tip}>• Describe visible causes if known</Text>
        <Text style={styles.tip}>• Estimate the delay if possible</Text>
        <Text style={styles.tip}>• Report only what you can see</Text>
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
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  locationInfo: {
    backgroundColor: "#eff6ff",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e40af",
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: "#3730a3",
  },
  noLocation: {
    fontSize: 14,
    color: "#dc2626",
    textAlign: "center",
    marginTop: 8,
  },
  submitButton: {
    marginTop: 16,
  },
  tipsCard: {
    margin: 16,
    marginTop: 0,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 12,
  },
  tip: {
    fontSize: 14,
    color: "#4b5563",
    marginBottom: 8,
  },
});

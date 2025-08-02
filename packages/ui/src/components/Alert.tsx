import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

interface AlertProps {
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  style?: ViewStyle;
}

export const Alert: React.FC<AlertProps> = ({ type, title, message, style }) => {
  const getAlertStyles = () => {
    switch (type) {
      case 'success':
        return { backgroundColor: '#d1fae5', borderColor: '#22c55e' };
      case 'warning':
        return { backgroundColor: '#fed7aa', borderColor: '#f59e0b' };
      case 'error':
        return { backgroundColor: '#fee2e2', borderColor: '#ef4444' };
      default:
        return { backgroundColor: '#dbeafe', borderColor: '#3b82f6' };
    }
  };

  const alertStyles = getAlertStyles();

  return (
    <View style={[styles.container, alertStyles, style]}>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  message: {
    fontSize: 14,
    color: '#4b5563',
    marginTop: 4,
  },
}); 
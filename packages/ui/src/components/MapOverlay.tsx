import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { TrafficCondition } from '@zam-app/shared';

interface MapOverlayProps {
  title: string;
  subtitle?: string;
  trafficLevel?: TrafficCondition['level'];
  style?: ViewStyle;
  position?: 'top' | 'bottom';
}

export const MapOverlay: React.FC<MapOverlayProps> = ({
  title,
  subtitle,
  trafficLevel,
  style,
  position = 'bottom',
}) => {
  const getTrafficColor = () => {
    switch (trafficLevel) {
      case 'low':
        return '#22c55e';
      case 'moderate':
        return '#f59e0b';
      case 'high':
        return '#f97316';
      case 'severe':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <View
      style={[
        styles.overlay,
        position === 'top' ? styles.topPosition : styles.bottomPosition,
        style,
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {trafficLevel && (
        <View
          style={[
            styles.trafficIndicator,
            { backgroundColor: getTrafficColor() },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topPosition: {
    top: 16,
  },
  bottomPosition: {
    bottom: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  trafficIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 12,
  },
}); 
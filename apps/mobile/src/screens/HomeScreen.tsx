import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { Button, LoadingSpinner, MapOverlay } from '@zam-app/ui';
import { GeoLocation, Route, TrafficCondition } from '@zam-app/shared';
import { useApi } from '../contexts/ApiContext';

export default function HomeScreen() {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [destination, setDestination] = useState<GeoLocation | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  
  const { getRoute, getPrediction } = useApi();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required to use this app');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const userLocation: GeoLocation = {
        lat: currentLocation.coords.latitude,
        lng: currentLocation.coords.longitude,
      };
      
      setLocation(userLocation);
      setMapRegion({
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    })();
  }, []);

  const handleMapPress = (event: any) => {
    const coordinate = event.nativeEvent.coordinate;
    setDestination({
      lat: coordinate.latitude,
      lng: coordinate.longitude,
    });
  };

  const calculateRoute = async () => {
    if (!location || !destination) return;
    
    setLoading(true);
    try {
      const routeData = await getRoute(location, destination);
      const prediction = await getPrediction(destination, new Date());
      
      // Enhance route with prediction data
      const enhancedRoute = {
        ...routeData,
        congestionLevel: prediction.predictedLevel,
      };
      
      setRoute(enhancedRoute);
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate route');
    } finally {
      setLoading(false);
    }
  };

  const getRouteColor = (level: TrafficCondition['level']) => {
    const colors = {
      low: '#22c55e',
      moderate: '#f59e0b',
      high: '#f97316',
      severe: '#ef4444',
    };
    return colors[level] || '#3b82f6';
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        region={mapRegion}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton
      >
        {location && (
          <Marker
            coordinate={{ latitude: location.lat, longitude: location.lng }}
            title="Your Location"
            pinColor="#3b82f6"
          />
        )}
        
        {destination && (
          <Marker
            coordinate={{ latitude: destination.lat, longitude: destination.lng }}
            title="Destination"
            pinColor="#ef4444"
          />
        )}
        
        {route && route.waypoints.length > 0 && (
          <Polyline
            coordinates={route.waypoints.map(wp => ({
              latitude: wp.location.lat,
              longitude: wp.location.lng,
            }))}
            strokeColor={getRouteColor(route.congestionLevel)}
            strokeWidth={4}
          />
        )}
      </MapView>
      
      {loading && (
        <View style={styles.loadingOverlay}>
          <LoadingSpinner />
        </View>
      )}
      
      {route && (
        <MapOverlay
          title={`Route to destination`}
          subtitle={`${(route.distance / 1000).toFixed(1)}km - ${Math.round(route.duration / 60)}min`}
          trafficLevel={route.congestionLevel}
          position="top"
        />
      )}
      
      {destination && !route && (
        <View style={styles.bottomButton}>
          <Button
            title="Calculate Route"
            onPress={calculateRoute}
            loading={loading}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomButton: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
}); 
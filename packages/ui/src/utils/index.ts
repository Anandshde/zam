import { Dimensions, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Screen dimensions
export const SCREEN_WIDTH = screenWidth;
export const SCREEN_HEIGHT = screenHeight;

// Device type detection
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const isWeb = Platform.OS === 'web';

// Responsive design helpers
export const getResponsiveValue = (
  baseValue: number,
  factor: number = 1
): number => {
  const scaleFactor = screenWidth / 375; // iPhone X width as base
  return Math.round(baseValue * scaleFactor * factor);
};

export const getResponsiveFontSize = (baseSize: number): number => {
  const scale = screenWidth / 320; // Smaller base for font scaling
  return Math.min(Math.max(baseSize * scale, baseSize * 0.8), baseSize * 1.2);
};

// Haptic feedback
export const hapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  if (isIOS) {
    switch (type) {
      case 'light':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
    }
  }
};

export const hapticSuccess = () => {
  if (isIOS) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
};

export const hapticError = () => {
  if (isIOS) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }
};

export const hapticWarning = () => {
  if (isIOS) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }
};

// Distance formatting
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

// Duration formatting
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes} min`;
};

// Traffic level colors and icons
export const getTrafficColor = (level: 'low' | 'moderate' | 'high' | 'severe'): string => {
  const colors = {
    low: '#22c55e',      // Green
    moderate: '#f59e0b',  // Amber
    high: '#f97316',      // Orange
    severe: '#ef4444',    // Red
  };
  return colors[level] || colors.moderate;
};

export const getTrafficEmoji = (level: 'low' | 'moderate' | 'high' | 'severe'): string => {
  const emojis = {
    low: '🟢',
    moderate: '🟡',
    high: '🟠',
    severe: '🔴',
  };
  return emojis[level] || emojis.moderate;
};

export const getTrafficLevelText = (level: 'low' | 'moderate' | 'high' | 'severe'): string => {
  const texts = {
    low: 'Light Traffic',
    moderate: 'Moderate Traffic',
    high: 'Heavy Traffic',
    severe: 'Severe Congestion',
  };
  return texts[level] || texts.moderate;
};

// Animation helpers
export const ANIMATION_DURATION = {
  fast: 200,
  normal: 300,
  slow: 500,
};

// Common animation configs
export const SPRING_CONFIG = {
  damping: 20,
  stiffness: 300,
  mass: 1,
};

export const TIMING_CONFIG = {
  duration: ANIMATION_DURATION.normal,
  useNativeDriver: true,
};

// Color manipulation
export const hexToRgba = (hex: string, alpha: number = 1): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const lighten = (color: string, amount: number): string => {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * amount);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;

  return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
};

export const darken = (color: string, amount: number): string => {
  return lighten(color, -amount);
};

// Date and time utilities
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  return formatDate(date);
};

// Validation helpers
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

// Safe area helpers
export const SAFE_AREA_PADDING = {
  top: isIOS ? 44 : 24,
  bottom: isIOS ? 34 : 24,
};

// Common dimensions
export const HEADER_HEIGHT = isIOS ? 44 : 56;
export const TAB_BAR_HEIGHT = isIOS ? 83 : 65;
export const BOTTOM_SHEET_MAX_HEIGHT = screenHeight * 0.9;

// Keyboard helpers
export const getKeyboardBehavior = () => {
  return isIOS ? 'padding' : 'height';
}; 
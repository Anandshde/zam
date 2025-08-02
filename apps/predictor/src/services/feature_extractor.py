from datetime import datetime
from typing import Dict, Any, Optional
import numpy as np

class FeatureExtractor:
    """Extract features from raw input data for ML model"""
    
    def extract(
        self,
        lat: float,
        lng: float,
        timestamp: datetime,
        additional_features: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Extract all features needed for prediction"""
        features = {}
        
        # Time-based features
        features['hour'] = timestamp.hour
        features['day_of_week'] = timestamp.weekday()
        features['month'] = timestamp.month
        features['is_weekend'] = 1 if timestamp.weekday() >= 5 else 0
        
        # Rush hour detection (7-9 AM and 5-7 PM)
        is_morning_rush = 7 <= timestamp.hour <= 9
        is_evening_rush = 17 <= timestamp.hour <= 19
        features['is_rush_hour'] = 1 if (is_morning_rush or is_evening_rush) else 0
        
        # Location features
        features['lat'] = lat
        features['lng'] = lng
        
        # Zone features (divide world into zones)
        features['lat_zone'] = int(lat / 10)
        features['lng_zone'] = int(lng / 10)
        
        # Add any additional features if provided
        if additional_features:
            # Weather features
            if 'weather' in additional_features:
                features['is_raining'] = 1 if additional_features['weather'] == 'rain' else 0
                features['is_snowing'] = 1 if additional_features['weather'] == 'snow' else 0
            
            # Event features
            if 'has_event' in additional_features:
                features['has_event'] = 1 if additional_features['has_event'] else 0
            
            # Historical average
            if 'historical_avg' in additional_features:
                features['historical_avg'] = additional_features['historical_avg']
        
        return features
    
    def extract_batch(
        self,
        data: list[Dict[str, Any]]
    ) -> np.ndarray:
        """Extract features for multiple data points"""
        feature_list = []
        
        for item in data:
            features = self.extract(
                lat=item['lat'],
                lng=item['lng'],
                timestamp=item['timestamp'],
                additional_features=item.get('additional_features')
            )
            feature_list.append(features)
        
        # Convert to numpy array
        feature_names = list(feature_list[0].keys())
        feature_matrix = np.array([
            [f[name] for name in feature_names]
            for f in feature_list
        ])
        
        return feature_matrix, feature_names
    
    def get_feature_importance(self, model, feature_names: list[str]) -> Dict[str, float]:
        """Get feature importance from trained model"""
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
            return {
                name: float(importance)
                for name, importance in zip(feature_names, importances)
            }
        return {}
    
    def validate_features(self, features: Dict[str, Any]) -> bool:
        """Validate that all required features are present"""
        required_features = [
            'hour', 'day_of_week', 'month', 'is_weekend',
            'is_rush_hour', 'lat', 'lng', 'lat_zone', 'lng_zone'
        ]
        
        return all(f in features for f in required_features) 
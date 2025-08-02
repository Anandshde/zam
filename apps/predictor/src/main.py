import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
import uvicorn

from .models.predictor import TrafficPredictor
from .services.feature_extractor import FeatureExtractor

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="ZAM Traffic Predictor",
    description="ML service for traffic jam prediction",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
predictor = TrafficPredictor()
feature_extractor = FeatureExtractor()

# Request/Response models
class Location(BaseModel):
    lat: float = Field(..., ge=-90, le=90, description="Latitude")
    lng: float = Field(..., ge=-180, le=180, description="Longitude")

class PredictionRequest(BaseModel):
    location: Location
    timestamp: str = Field(..., description="ISO format timestamp")
    additional_features: Optional[dict] = None

class PredictionFactor(BaseModel):
    name: str
    impact: float = Field(..., ge=-1, le=1)
    description: Optional[str] = None

class JamPrediction(BaseModel):
    probability: float = Field(..., ge=0, le=1)
    confidence: float = Field(..., ge=0, le=1)
    predicted_level: str = Field(..., pattern="^(low|moderate|high|severe)$")
    predicted_delay: Optional[int] = Field(None, ge=0)
    factors: Optional[List[PredictionFactor]] = None

class PredictionResponse(BaseModel):
    prediction: JamPrediction
    location: Location
    timestamp: datetime
    model_version: str

@app.get("/")
async def root():
    return {
        "service": "ZAM Traffic Predictor",
        "version": "1.0.0",
        "status": "healthy"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": predictor.is_loaded(),
        "timestamp": datetime.utcnow()
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict_traffic(request: PredictionRequest):
    try:
        # Parse timestamp
        timestamp = datetime.fromisoformat(request.timestamp.replace('Z', '+00:00'))
        
        # Extract features
        features = feature_extractor.extract(
            lat=request.location.lat,
            lng=request.location.lng,
            timestamp=timestamp,
            additional_features=request.additional_features
        )
        
        # Make prediction
        prediction_result = predictor.predict(features)
        
        # Determine traffic level based on probability
        if prediction_result['probability'] < 0.3:
            level = 'low'
        elif prediction_result['probability'] < 0.5:
            level = 'moderate'
        elif prediction_result['probability'] < 0.7:
            level = 'high'
        else:
            level = 'severe'
        
        # Calculate predicted delay
        predicted_delay = int(prediction_result['probability'] * 30)  # Max 30 minutes
        
        # Prepare factors (mock data for now)
        factors = [
            PredictionFactor(
                name="Time of Day",
                impact=0.7 if 7 <= timestamp.hour <= 9 or 17 <= timestamp.hour <= 19 else -0.3,
                description="Rush hour impact"
            ),
            PredictionFactor(
                name="Day of Week",
                impact=0.5 if timestamp.weekday() < 5 else -0.5,
                description="Weekday vs Weekend"
            ),
            PredictionFactor(
                name="Location Type",
                impact=0.3,
                description="Urban area with high traffic density"
            )
        ]
        
        # Prepare response
        response = PredictionResponse(
            prediction=JamPrediction(
                probability=prediction_result['probability'],
                confidence=prediction_result['confidence'],
                predicted_level=level,
                predicted_delay=predicted_delay,
                factors=factors
            ),
            location=request.location,
            timestamp=timestamp,
            model_version=predictor.model_version
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train")
async def train_model():
    """Endpoint to trigger model training (admin only)"""
    # In production, this would be protected and trigger actual training
    return {
        "status": "training_not_implemented",
        "message": "Training pipeline not yet implemented"
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("ENV") == "development"
    ) 
from flask import Flask, request, jsonify, render_template
import joblib
import pandas as pd
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Load trained model
model = joblib.load("travel_time_model.pkl")

@app.route("/")
def home():
    return render_template("index.html")

# 🔥 Prediction API
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json

    # Convert input into DataFrame
    input_data = pd.DataFrame([{
        "route_from": data["route_from"],
        "route_to": data["route_to"],
        "day_of_week": data["day_of_week"],
        "hour": int(data["hour"]),
        "road_type": data["road_type"],
        "vehicle_type": data["vehicle_type"]
    }])

    # Prediction
    prediction = model.predict(input_data)[0]

    return jsonify({
        "predicted_time": float(prediction)
    })

if __name__ == "__main__":
    app.run(debug=True)
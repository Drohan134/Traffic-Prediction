import os
from flask import Flask, render_template, request
from model.pkl import get_best_route

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    source = request.form["source"]
    destination = request.form["destination"]
    hour = int(request.form["hour"])
    day = int(request.form["day"])

    route, time = get_best_route(source, destination, hour, day)

    if route:
        result = f"Route: {' → '.join(route)} | Time: {round(time,2)} min"
    else:
        result = "No route found ❌"

    return render_template("index.html", prediction_text=result)

app.run(host="0.0.0.0", port=81)

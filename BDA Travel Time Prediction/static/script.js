// Initialize map (Pune)
var map = L.map('map').setView([18.5204, 73.8567], 13);

// Map tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

let marker1, marker2, routeLine;

// 🔥 FIXED geocoding (Pune only)
async function getCoords(place) {

    let query = place + ", Pune, Maharashtra, India";

    let url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}&bounded=1&viewbox=73.7,18.7,74.0,18.4`;

    let res = await fetch(url);
    let data = await res.json();

    if (data.length === 0) {
        alert("Location not found in Pune!");
        return null;
    }

    return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// 🔥 Main function
async function predictAndShow() {

    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;

    let coords1 = await getCoords(from);
    let coords2 = await getCoords(to);

    if (!coords1 || !coords2) return;

    // Clear old
    if (marker1) map.removeLayer(marker1);
    if (marker2) map.removeLayer(marker2);
    if (routeLine) map.removeLayer(routeLine);

    // Markers
    marker1 = L.marker(coords1).addTo(map).bindPopup("From");
    marker2 = L.marker(coords2).addTo(map).bindPopup("To");

    // Route line
    routeLine = L.polyline([coords1, coords2], {color: 'blue', weight: 4}).addTo(map);

    map.fitBounds(routeLine.getBounds());

    // 🔥 Backend ML call
    let response = await fetch("/predict", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            route_from: from,
            route_to: to,
            day_of_week: document.getElementById("day").value,
            hour: document.getElementById("hour").value,
            vehicle_type: document.getElementById("vehicle").value,
            road_type: document.getElementById("road").value
        })
    });

    let result = await response.json();

    document.getElementById("result").innerHTML =
        "⏱️ " + result.predicted_time.toFixed(2) + " mins";
}
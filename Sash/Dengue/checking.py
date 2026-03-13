from flask import Flask, render_template_string, jsonify
import json, os

app = Flask(__name__)

# Use Flask’s static_folder reference
GEOJSON_PATH = os.path.join(app.static_folder, "geo", "coimbatore_regions.geojson")

@app.route("/")
def home():
    return render_template_string("""
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>GeoJSON Test</title>
      <script src="https://cdn.plot.ly/plotly-latest.min.js"></script>
      <style>body{margin:0;padding:0;}#map{height:100vh;}</style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        fetch("/geojson")
          .then(r=>r.json())
          .then(data=>{
            const mapData=[{
              type:"choroplethmapbox",
              geojson:data,
              locations:data.features.map(f=>f.properties.region),
              z:data.features.map(()=>1),
              colorscale:"Viridis",
              marker:{line:{width:1,color:"#fff"}},
              hoverinfo:"text"
            }];
            const layout={
              mapbox:{
                style:"carto-positron",
                center:{lat:11.0,lon:76.96},
                zoom:9
              },
              margin:{t:0,b:0,l:0,r:0}
            };
            Plotly.newPlot("map",mapData,layout);
          });
      </script>
    </body>
    </html>
    """)

@app.route("/geojson")
def geojson():
    """Serve GeoJSON file"""
    if not os.path.exists(GEOJSON_PATH):
        return jsonify({"error": f"File not found at {GEOJSON_PATH}"}), 404
    with open(GEOJSON_PATH, "r", encoding="utf-8") as f:
        return jsonify(json.load(f))

if __name__ == "__main__":
    app.run(debug=True)


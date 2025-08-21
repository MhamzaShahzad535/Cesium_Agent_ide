# Cesium IDE v2

Preset buttons for Optical, SAR, and Detections, plus optional STAC and Detections API integration.

## Run
```bash
npm install
npm run dev
# open http://localhost:5173
```

## Use
- Set **TiTiler base** to your tile server, then use **Add Optical** or **Add SAR** to add imagery from a COG URL.
- Use **Add Detections** with a GeoJSON URL. There is a demo at `/demo_detections.json`.
- To use APIs, set **STAC API base** and **Detections API base** and click **Load Latest from STAC**, then **Load Detections for Item**.

The STAC loader picks the first asset href and prefers assets whose media_type contains the phrase "cloud-optimized".

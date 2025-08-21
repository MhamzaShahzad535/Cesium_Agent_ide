import "cesium/Build/Cesium/Widgets/widgets.css";
import * as Cesium from "cesium";

// Viewer
const viewer = new Cesium.Viewer("app", {
  terrainProvider: new Cesium.EllipsoidTerrainProvider(),
  baseLayerPicker: false,
  geocoder: false,
  timeline: false,
  animation: false,
  navigationHelpButton: false,
  sceneModePicker: false,
  infoBox: true,
});
viewer.scene.requestRenderMode = true;
viewer.scene.maximumRenderTimeChange = Infinity;
viewer.scene.globe.depthTestAgainstTerrain = true;

const Layers = { imagery: [], vectors: {}, tilesets: {} };

function status(msg, cls = "") {
  const el = document.getElementById("status");
  el.className = "status small " + cls;
  el.textContent = msg;
}

/* ---------------- Imagery helpers (auto-detect + fallback) ---------------- */

function tilerBaseClean(v) {
  return (v || "").replace(/\/$/, "");
}

// Try to read the server's tile template from TileJSON first.
// Works with both /cog/WebMercatorQuad/tilejson.json and /cog/tilejson.json.
async function addImageryFromTileJSON(tilerBase, cogUrl) {
  throw new Error("Force fallback");
  const base = tilerBaseClean(tilerBase);
  const enc = encodeURIComponent(cogUrl);

  const candidates = [
    `${base}/cog/WebMercatorQuad/tilejson.json?url=${enc}`,
    `${base}/cog/tilejson.json?url=${enc}`,
  ];

  let template = null;
  let lastErr = null;

  for (const u of candidates) {
    try {
      const r = await fetch(u);
      if (!r.ok) {
        lastErr = `${u} -> ${r.status}`;
        continue;
      }
      const tj = await r.json();
      if (Array.isArray(tj.tiles) && tj.tiles.length) {
        template = tj.tiles[0]; // Use server-provided template
        break;
      }
    } catch (e) {
      lastErr = `${u} -> ${e}`;
    }
  }

  if (!template) {
    throw new Error(`No tile template from tiler. Last error: ${lastErr}`);
  }

  const provider = new Cesium.UrlTemplateImageryProvider({
    url: template,
    tilingScheme: new Cesium.WebMercatorTilingScheme(),
    maximumLevel: 18,
  });
  const layer = viewer.imageryLayers.addImageryProvider(provider);
  Layers.imagery.push(layer);
  viewer.scene.requestRender();
  return layer;
}

// Fallback to explicit WebMercatorQuad path if TileJSON fetch fails or is blocked by CORS
function addImageryFallback(tilerBase, cogUrl) {
  const base = tilerBaseClean(tilerBase);
  const enc = encodeURIComponent(cogUrl);
  const template = `${base}/cog/WebMercatorQuad/tiles/{z}/{x}/{y}.png?url=${enc}`;
  const provider = new Cesium.UrlTemplateImageryProvider({
    url: template,
    tilingScheme: new Cesium.WebMercatorTilingScheme(),
    maximumLevel: 18,
  });
  const layer = viewer.imageryLayers.addImageryProvider(provider);
  Layers.imagery.push(layer);
  viewer.scene.requestRender();
  return layer;
}

function clearImagery() {
  const layers = viewer.imageryLayers;
  while (Layers.imagery.length) {
    const lyr = Layers.imagery.pop();
    const idx = layers.indexOf(lyr);
    if (idx !== -1) layers.remove(lyr, false);
  }
  viewer.scene.requestRender();
}

/* ---------------- Vectors (detections) ---------------- */

async function addGeoJson(name, url) {
  const ds = await Cesium.GeoJsonDataSource.load(url, { clampToGround: false });
  Layers.vectors[name] = ds;
  viewer.dataSources.add(ds);
  viewer.flyTo(ds);
  viewer.scene.requestRender();
  return ds;
}
function clearDetections() {
  for (const [, ds] of Object.entries(Layers.vectors)) {
    viewer.dataSources.remove(ds, true);
  }
  Layers.vectors = {};
  viewer.scene.requestRender();
}

/* ---------------- Camera helpers ---------------- */

function flyToBBox(w, s, e, n) {
  const rect = Cesium.Rectangle.fromDegrees(w, s, e, n);
  viewer.camera.flyTo({ destination: rect });
}

/* ---------------- STAC integration ---------------- */

async function loadLatestFromStac() {
  const stacBase = (document.getElementById("stacBase").value || "").trim();
  if (!stacBase) return status("Enter STAC API base", "error");

  const w = document.getElementById("bboxW").value;
  const s = document.getElementById("bboxS").value;
  const e = document.getElementById("bboxE").value;
  const n = document.getElementById("bboxN").value;

  const params = new URLSearchParams({ limit: "1", sortby: "-datetime" });
  if (w && s && e && n) params.set("bbox", [w, s, e, n].join(","));

  const url = `${stacBase.replace(/\/$/, "")}/stac/search?${params.toString()}`;
  status("Querying STAC...", "");
  const res = await fetch(url);
  if (!res.ok) return status("STAC search failed", "error");

  const data = await res.json();
  const feats = data.features || data.items || [];
  if (!feats.length) return status("No STAC items found", "error");
  const item = feats[0];

  const itemId = item.id || item.properties?.id || "unknown";
  document.getElementById("selectedItemId").value = itemId;

  // choose first asset, prefer a COG
  let assetHref = null;
  if (item.assets) {
    const entries = Object.entries(item.assets);
    const preferred = entries.find(([_, v]) =>
      (v.media_type || "").includes("cloud-optimized")
    );
    assetHref = preferred ? preferred[1].href : entries[0]?.[1]?.href;
  }
  if (!assetHref) return status("No asset href in STAC item", "error");

  const tilerBase = (document.getElementById("tilerBase").value || "").trim();
  try {
    await addImageryFromTileJSON(tilerBase, assetHref);
    status(`Loaded STAC item ${itemId}`, "success");
  } catch (e) {
    console.warn("TileJSON failed, using fallback...", e);
    addImageryFallback(tilerBase, assetHref);
    status(`Loaded STAC item ${itemId} (fallback)`, "success");
  }

  // Fly to bbox if present
  const bbox = item.bbox;
  if (Array.isArray(bbox) && bbox.length === 4) {
    flyToBBox(bbox[0], bbox[1], bbox[2], bbox[3]);
  }
}

/* ---------------- Detections API integration ---------------- */

async function loadDetectionsForItem() {
  const detBase = (document.getElementById("detApiBase").value || "").trim();
  const itemId = (document.getElementById("selectedItemId").value || "").trim();
  if (!detBase || !itemId) return status("Enter detections API base and select an item", "error");

  const url = `${detBase.replace(/\/$/, "")}/detections?item_id=${encodeURIComponent(itemId)}`;
  status("Fetching detections...", "");
  try {
    await addGeoJson("detections", url);
    status("Detections loaded from API", "success");
  } catch (e) {
    console.error(e);
    status("Failed to load detections from API", "error");
  }
}

/* ---------------- Wire buttons ---------------- */

document.getElementById("btnAddOptical").addEventListener("click", async () => {
  const base = document.getElementById("tilerBase").value.trim();
  const href = document.getElementById("opticalUrl").value.trim();
  if (!base || !href) return status("Enter tiler base and optical URL", "error");

  try {
    await addImageryFromTileJSON(base, href);
    status("Optical added", "success");
  } catch (e) {
    console.warn("TileJSON failed, trying fallback...", e);
    try {
      addImageryFallback(base, href);
      status("Optical added with fallback", "success");
    } catch (e2) {
      console.error(e2);
      status("Failed to add Optical", "error");
    }
  }
});

document.getElementById("btnAddSar").addEventListener("click", async () => {
  const base = document.getElementById("tilerBase").value.trim();
  const href = document.getElementById("sarUrl").value.trim();
  if (!base || !href) return status("Enter tiler base and SAR URL", "error");

  try {
    await addImageryFromTileJSON(base, href);
    status("SAR added", "success");
  } catch (e) {
    console.warn("TileJSON failed, trying fallback...", e);
    try {
      addImageryFallback(base, href);
      status("SAR added with fallback", "success");
    } catch (e2) {
      console.error(e2);
      status("Failed to add SAR", "error");
    }
  }
});

document.getElementById("btnAddDetections").addEventListener("click", async () => {
  const url = document.getElementById("detectionsUrl").value.trim();
  if (!url) return status("Enter detections GeoJSON URL", "error");
  try {
    await addGeoJson("detections", url);
    status("Detections added", "success");
  } catch (e) {
    console.error(e);
    status("Failed to add detections", "error");
  }
});

document.getElementById("btnClearImagery").addEventListener("click", () => {
  clearImagery();
  status("Imagery cleared", "success");
});
document.getElementById("btnClearDetections").addEventListener("click", () => {
  clearDetections();
  status("Detections cleared", "success");
});
document.getElementById("btnLoadLatestFromStac").addEventListener("click", loadLatestFromStac);
document.getElementById("btnLoadDetectionsForItem").addEventListener("click", loadDetectionsForItem);
document.getElementById("btnFlyTo").addEventListener("click", () => {
  const w = parseFloat(document.getElementById("camW").value);
  const s = parseFloat(document.getElementById("camS").value);
  const e = parseFloat(document.getElementById("camE").value);
  const n = parseFloat(document.getElementById("camN").value);
  if ([w, s, e, n].some(Number.isNaN)) return status("Enter valid numbers for W,S,E,N", "error");
  flyToBBox(w, s, e, n);
  status("Camera moved", "success");
});

// Defaults
viewer.camera.flyTo({
  destination: Cesium.Cartesian3.fromDegrees(-94.7, 29.4, 150000), // Houston/Hurricane Harvey area
});

// Pick handler
const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
handler.setInputAction((movement) => {
  const picked = viewer.scene.pick(movement.position);
  if (picked && picked.id) viewer.selectedEntity = picked.id;
}, Cesium.ScreenSpaceEventType.LEFT_CLICK);

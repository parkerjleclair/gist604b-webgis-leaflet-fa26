
/*
 * Adirondack Road–Freshwater Proximity Inventory
 * University of Arizona — GIST 604B
 *
 * Preliminary and unverified spatial inventory.
 * Road salting practices have not been established.
 */

// Initialize map centered on Adirondack Park
const map = L.map("map", {
  center: [43.95, -74.35],
  zoom: 9,
  zoomControl: true
});

// Add OpenStreetMap basemap
const osmBasemap = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19
  }
);

osmBasemap.addTo(map);

// Add metric scale bar
L.control.scale({
  position: "bottomleft",
  metric: true,
  imperial: false
}).addTo(map);

// Group for geographic overlays
const overlayGroups = {
  "Adirondack Blue Line": L.layerGroup(),
  "Mapped roads": L.layerGroup(),
  "Waterbodies near roads": L.layerGroup(),
  "Waterway segments near roads": L.layerGroup(),
  "Mapped road–waterway intersections": L.layerGroup()
};

// Add layer controls
L.control.layers(
  {
    "OpenStreetMap": osmBasemap
  },
  overlayGroups,
  {
    collapsed: false,
    position: "topright"
  }
).addTo(map);

console.log("Adirondack Leaflet WebGIS initialized.");

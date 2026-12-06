
/*
 * Adirondack Road–Freshwater Proximity Inventory
 * University of Arizona — GIST 604B
 *
 * Preliminary inventory based on OpenStreetMap data.
 * Features have not been independently field-verified.
 * Road maintenance and salting practices are unknown.
 */

// Initialize Leaflet map
const map = L.map("map", {
  center: [43.95, -74.35],
  zoom: 9,
  zoomControl: true,
  preferCanvas: true
});

// OpenStreetMap basemap
const osmBasemap = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19
  }
).addTo(map);

// Scale bar
L.control.scale({
  position: "bottomleft",
  metric: true,
  imperial: false
}).addTo(map);

// Overlay groups
const boundaryLayer = L.layerGroup().addTo(map);
const roadsLayer = L.layerGroup();
const waterbodiesLayer = L.layerGroup().addTo(map);
const waterwaysLayer = L.layerGroup().addTo(map);
const crossingsLayer = L.layerGroup().addTo(map);

// Layer controls
L.control.layers(
  { "OpenStreetMap": osmBasemap },
  {
    "Adirondack Blue Line": boundaryLayer,
    "Mapped roads": roadsLayer,
    "Waterbodies within 100 m of roads": waterbodiesLayer,
    "Waterway segments within 100 m of roads": waterwaysLayer,
    "Mapped road–waterway intersections": crossingsLayer
  },
  {
    collapsed: true,
    position: "topright"
  }
).addTo(map);

// Escape feature attributes before placing them in HTML.
function escapeHTML(value) {
  return String(value ?? "Not available").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );
}

// Load GeoJSON into a layer group
async function loadGeoJSON(url, group, options = {}) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const geojson = await response.json();

    const layer = L.geoJSON(geojson, options);
    group.addLayer(layer);

    console.log(`Loaded ${url}: ${geojson.features.length} features`);

    return layer;
  } catch (error) {
    console.error(`Unable to load ${url}:`, error);
    return null;
  }
}

// Load Adirondack boundary
loadGeoJSON("data/adirondack_boundary.geojson", boundaryLayer, {
  style: {
    color: "#163A5F",
    weight: 3,
    opacity: 1,
    fill: false
  }
}).then(layer => {
  if (layer) {
    map.fitBounds(layer.getBounds(), { padding: [20, 20] });
  }
});

// Load roads
loadGeoJSON("data/adirondack_roads.geojson", roadsLayer, {
  style: {
    color: "#757575",
    weight: 1.2,
    opacity: 0.7
  },
  onEachFeature: (feature, layer) => {
    const p = feature.properties;

    layer.bindPopup(`
      <strong>${escapeHTML(p.name)}</strong><br>
      Road classification: ${escapeHTML(p.fclass)}<br>
      Mapped length: ${escapeHTML(p.length_km)} km<br>
      <em>Winter salting and seasonal status unknown.</em>
    `);
  }
});

// Load lakes and ponds
loadGeoJSON(
  "data/adirondack_waterbodies_near_roads.geojson",
  waterbodiesLayer,
  {
    style: {
      color: "#267EAC",
      weight: 1,
      fillColor: "#5AA9D6",
      fillOpacity: 0.65
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(`
        <strong>${escapeHTML(p.name)}</strong><br>
        OSM classification: ${escapeHTML(p.fclass)}<br>
        Area: ${escapeHTML(p.area_km2)} km²<br>
        <em>
          Some portion of this mapped waterbody lies
          within 100 m of a selected road.
          Road treatment status is unknown.
        </em>
      `);
    }
  }
);

// Load nearby river and stream segments
loadGeoJSON(
  "data/adirondack_waterways_near_roads.geojson",
  waterwaysLayer,
  {
    style: {
      color: "#E87722",
      weight: 2.5,
      opacity: 0.9
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(`
        <strong>${escapeHTML(p.name)}</strong><br>
        Waterway type: ${escapeHTML(p.fclass)}<br>
        Length within 100 m: ${escapeHTML(p.exposure_km)} km<br>
        <em>
          Proximity is not evidence of salt contamination.
        </em>
      `);
    }
  }
);

// Load mapped intersections
loadGeoJSON(
  "data/adirondack_road_waterway_crossings.geojson",
  crossingsLayer,
  {
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 3,
        color: "#8B1E1E",
        weight: 1,
        fillColor: "#CC3333",
        fillOpacity: 0.8
      }),
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(`
        <strong>Mapped road–waterway intersection</strong><br>
        Road: ${escapeHTML(p.road_name)}<br>
        Road class: ${escapeHTML(p.road_class)}<br>
        Waterway: ${escapeHTML(p.waterway_name)}<br>
        Waterway class: ${escapeHTML(p.waterway_class)}<br>
        <em>
          Geometric intersection only; not field-verified
          as a bridge, culvert, or runoff entry location.
        </em>
      `);
    }
  }
);

// Map legend
const legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
  const div = L.DomUtil.create("div", "map-legend");

  div.innerHTML = `
    <strong>Map Legend</strong>
    <div><span class="legend-line boundary"></span> Adirondack Blue Line</div>
    <div><span class="legend-line roads"></span> Mapped roads</div>
    <div><span class="legend-swatch waterbodies"></span> Waterbodies near roads</div>
    <div><span class="legend-line waterways"></span> Waterway segments near roads</div>
    <div><span class="legend-dot crossings"></span> Mapped intersections</div>
    <hr>
    <small>
      Preliminary, unverified inventory.<br>
      Road salting and seasonal status unknown.
    </small>
  `;

  return div;
};

legend.addTo(map);

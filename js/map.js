
/*
 * Adirondack Road–Freshwater Proximity Inventory
 * University of Arizona — GIST 604B
 *
 * Preliminary spatial inventory using OpenStreetMap data.
 * Features have not been independently field-verified.
 * Road salting, maintenance, and seasonal status are unknown.
 */

// Initialize map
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

// Metric scale bar
L.control.scale({
  position: "bottomleft",
  metric: true,
  imperial: false
}).addTo(map);

// Create panes to maintain the correct drawing order
function createMapPane(name, zIndex) {
  map.createPane(name);
  map.getPane(name).style.zIndex = zIndex;
}

createMapPane("allWaterbodiesPane", 410);
createMapPane("nearWaterbodiesPane", 420);
createMapPane("roadsPane", 430);
createMapPane("allWaterwaysPane", 440);
createMapPane("nearWaterwaysPane", 450);
createMapPane("crossingsPane", 470);
createMapPane("boundaryPane", 480);

// Overlay layer groups
const allWaterbodiesLayer = L.layerGroup().addTo(map);
const nearWaterbodiesLayer = L.layerGroup().addTo(map);
const allWaterwaysLayer = L.layerGroup().addTo(map);
const nearWaterwaysLayer = L.layerGroup().addTo(map);

const roadsLayer = L.layerGroup();
const crossingsLayer = L.layerGroup().addTo(map);
const boundaryLayer = L.layerGroup().addTo(map);

// Layer control
L.control.layers(
  {
    "OpenStreetMap": osmBasemap
  },
  {
    "Adirondack Blue Line": boundaryLayer,
    "All mapped waterbodies (blue)": allWaterbodiesLayer,
    "Waterbodies within 100 m (amber)": nearWaterbodiesLayer,
    "All mapped rivers and streams (blue)": allWaterwaysLayer,
    "Waterway portions within 100 m (orange)": nearWaterwaysLayer,
    "Mapped roads": roadsLayer,
    "Mapped road–waterway intersections": crossingsLayer
  },
  {
    collapsed: true,
    position: "topright"
  }
).addTo(map);

// Sanitize attribute values before showing HTML popups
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

// Standardized popup formatting
function popupContent(title, rows, note) {
  const content = rows.map(([label, value]) => `
    <div>
      <strong>${escapeHTML(label)}:</strong>
      ${escapeHTML(value)}
    </div>
  `).join("");

  return `
    <div class="feature-popup">
      <strong>${escapeHTML(title)}</strong>
      <hr>
      ${content}
      ${note ? `<p class="popup-note">${escapeHTML(note)}</p>` : ""}
    </div>
  `;
}

// Reusable GeoJSON loader
async function loadGeoJSON(url, group, options) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const geojson = await response.json();
    const layer = L.geoJSON(geojson, options);

    group.addLayer(layer);

    console.log(
      `Loaded ${url}: ${geojson.features.length} features`
    );

    return layer;
  } catch (error) {
    console.error(`Failed to load ${url}:`, error);
    return null;
  }
}

// 1. All mapped lakes, ponds, and reservoirs (blue)
loadGeoJSON(
  "data/adirondack_all_waterbodies.geojson",
  allWaterbodiesLayer,
  {
    pane: "allWaterbodiesPane",
    style: {
      color: "#267EAC",
      weight: 0.7,
      fillColor: "#5AA9D6",
      fillOpacity: 0.65
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        p.name,
        [
          ["Feature type", p.fclass],
          ["Mapped area", `${p.area_km2} km²`]
        ],
        "Complete mapped waterbody inventory. Amber overlay identifies waterbodies within 100 m of selected roads."
      ));
    }
  }
);

// 2. Waterbodies within 100 meters (amber)
loadGeoJSON(
  "data/adirondack_waterbodies_near_roads.geojson",
  nearWaterbodiesLayer,
  {
    pane: "nearWaterbodiesPane",
    style: {
      color: "#A46D1E",
      weight: 1.2,
      fillColor: "#E8AD57",
      fillOpacity: 0.82
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        p.name,
        [
          ["Feature type", p.fclass],
          ["Mapped area", `${p.area_km2} km²`],
          ["Road proximity", "Within 100 m"]
        ],
        "At least part of this waterbody is within 100 m of a selected mapped road. Road treatment status is unknown."
      ));
    }
  }
);

// 3. Complete river and stream network (blue)
loadGeoJSON(
  "data/adirondack_all_waterways.geojson",
  allWaterwaysLayer,
  {
    pane: "allWaterwaysPane",
    style: {
      color: "#388DB8",
      weight: 1.6,
      opacity: 0.85
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        p.name,
        [
          ["Waterway type", p.fclass],
          ["Mapped feature length", `${p.length_km} km`]
        ],
        "Complete mapped waterway feature. Orange overlays indicate portions within 100 m of selected roads."
      ));
    }
  }
);

// 4. River and stream portions within 100 meters (orange)
loadGeoJSON(
  "data/adirondack_waterways_near_roads.geojson",
  nearWaterwaysLayer,
  {
    pane: "nearWaterwaysPane",
    style: {
      color: "#E87722",
      weight: 3,
      opacity: 0.95
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        p.name,
        [
          ["Waterway type", p.fclass],
          ["Length within 100 m", `${p.exposure_km} km`]
        ],
        "Proximity to a selected road does not establish road-salt application, runoff delivery, or contamination."
      ));
    }
  }
);

// 5. Selected mapped roads (gray, initially hidden)
loadGeoJSON(
  "data/adirondack_roads.geojson",
  roadsLayer,
  {
    pane: "roadsPane",
    style: {
      color: "#777777",
      weight: 1.3,
      opacity: 0.7
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        p.name,
        [
          ["Road class", p.fclass],
          ["Mapped feature length", `${p.length_km} km`]
        ],
        "Road salting practices, seasonal access, and winter maintenance status have not been verified."
      ));
    }
  }
);

// 6. Mapped road–waterway intersections (red)
loadGeoJSON(
  "data/adirondack_road_waterway_crossings.geojson",
  crossingsLayer,
  {
    pane: "crossingsPane",
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        pane: "crossingsPane",
        radius: 3.5,
        color: "#8B1E1E",
        weight: 1,
        fillColor: "#CC3333",
        fillOpacity: 0.85
      }),
    onEachFeature: (feature, layer) => {
      const p = feature.properties;

      layer.bindPopup(popupContent(
        "Mapped road–waterway intersection",
        [
          ["Road", p.road_name],
          ["Road classification", p.road_class],
          ["Waterway", p.waterway_name],
          ["Waterway type", p.waterway_class]
        ],
        "Geometric intersection only; not verified as a bridge, culvert, or runoff entry point."
      ));
    }
  }
);

// 7. Adirondack Blue Line (navy)
loadGeoJSON(
  "data/adirondack_boundary.geojson",
  boundaryLayer,
  {
    pane: "boundaryPane",
    style: {
      color: "#163A5F",
      weight: 3,
      opacity: 1,
      fill: false
    }
  }
).then(layer => {
  if (layer) {
    map.fitBounds(layer.getBounds(), {
      padding: [20, 20]
    });
  }
});

// Static legend explaining proximity classifications
const legend = L.control({
  position: "bottomright"
});

legend.onAdd = function () {
  const div = L.DomUtil.create("div", "map-legend");

  div.innerHTML = `
    <strong>Freshwater Proximity Inventory</strong>

    <div>
      <span class="legend-line boundary"></span>
      Adirondack Blue Line
    </div>

    <div>
      <span class="legend-line roads"></span>
      Mapped roads
    </div>

    <div>
      <span class="legend-swatch all-waterbodies"></span>
      All mapped waterbodies
    </div>

    <div>
      <span class="legend-swatch near-waterbodies"></span>
      Waterbodies within 100 m
    </div>

    <div>
      <span class="legend-line all-waterways"></span>
      All rivers and streams
    </div>

    <div>
      <span class="legend-line near-waterways"></span>
      Waterway portions within 100 m
    </div>

    <div>
      <span class="legend-dot crossings"></span>
      Mapped road–waterway intersections
    </div>

    <hr>

    <small>
      Preliminary, unverified inventory.<br>
      Road salting and seasonal status unknown.<br>
      Proximity does not indicate contamination.
    </small>
  `;

  L.DomEvent.disableClickPropagation(div);
  L.DomEvent.disableScrollPropagation(div);

  return div;
};

legend.addTo(map);

console.log("Adirondack freshwater proximity map initialized.");

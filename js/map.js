
/*
 * Adirondack Road–Freshwater Proximity Inventory
 * University of Arizona — GIST 604B
 *
 * Preliminary spatial inventory using OpenStreetMap data.
 * Features have not been independently field-verified.
 * Road salting, maintenance, and seasonal status are unknown.
 */

// ============================================================
// 1. INITIALIZE MAP
// ============================================================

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


// ============================================================
// 2. CREATE MAP PANES
// ============================================================

// Panes maintain consistent drawing order regardless of
// which GeoJSON dataset finishes loading first.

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


// ============================================================
// 3. OVERLAY LAYER GROUPS
// ============================================================

const allWaterbodiesLayer = L.layerGroup().addTo(map);
const nearWaterbodiesLayer = L.layerGroup().addTo(map);

const allWaterwaysLayer = L.layerGroup().addTo(map);
const nearWaterwaysLayer = L.layerGroup().addTo(map);

const roadsLayer = L.layerGroup();

const crossingsLayer = L.layerGroup().addTo(map);
const boundaryLayer = L.layerGroup().addTo(map);


// ============================================================
// 4. LAYER CONTROL
// ============================================================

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


// ============================================================
// 5. POPUP FORMATTING
// ============================================================

// Escape feature attributes before displaying them as HTML.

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

// Generate consistent popup content.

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
      ${note
        ? `<p class="popup-note">${escapeHTML(note)}</p>`
        : ""}
    </div>
  `;
}


// ============================================================
// 6. REUSABLE GEOJSON LOADER
// ============================================================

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


// ============================================================
// 7. ALL MAPPED WATERBODIES — BLUE
// ============================================================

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
        "Complete mapped waterbody inventory. Amber overlays identify waterbodies within 100 meters of selected roads."
      ));
    }
  }
);


// ============================================================
// 8. WATERBODIES WITHIN 100 METERS — AMBER
// ============================================================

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
        "At least part of this mapped waterbody lies within 100 meters of a selected road. Road treatment status is unknown."
      ));
    }
  }
);


// ============================================================
// 9. ALL MAPPED RIVERS AND STREAMS — BLUE
// ============================================================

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
        "Complete mapped waterway feature. Orange overlays identify portions within 100 meters of selected roads."
      ));
    }
  }
);


// ============================================================
// 10. WATERWAY PORTIONS WITHIN 100 METERS — ORANGE
// ============================================================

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


// ============================================================
// 11. SELECTED MAPPED ROADS — GRAY
// ============================================================

// Initially hidden to reduce visual clutter.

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


// ============================================================
// 12. MAPPED ROAD–WATERWAY INTERSECTIONS — RED
// ============================================================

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
        "Geometric intersection only; not independently verified as a bridge, culvert, or runoff entry location."
      ));
    }
  }
);


// ============================================================
// 13. ADIRONDACK PARK BOUNDARY — NAVY BLUE
// ============================================================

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


// ============================================================
// 14. COLLAPSIBLE, MOBILE-RESPONSIVE MAP LEGEND
// ============================================================

const legend = L.control({
  position: "bottomright"
});

legend.onAdd = function () {
  const div = L.DomUtil.create("div", "map-legend");

  // Collapsed by default on mobile; expanded on desktop.
  const isMobile = window.matchMedia(
    "(max-width: 700px)"
  ).matches;

  div.innerHTML = `
    <details class="legend-details" ${isMobile ? "" : "open"}>

      <summary class="legend-toggle">
        <strong>Map Legend</strong>
        <span
          class="legend-chevron"
          aria-hidden="true"
        ></span>
      </summary>

      <div class="legend-content">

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

      </div>
    </details>
  `;

  // Prevent tapping, clicking, or scrolling inside the
  // legend from accidentally controlling the map.
  L.DomEvent.disableClickPropagation(div);
  L.DomEvent.disableScrollPropagation(div);

  return div;
};

legend.addTo(map);


// ============================================================
// 15. INITIALIZATION COMPLETE
// ============================================================

console.log(
  "Adirondack freshwater proximity map initialized."
);

# Adirondack Road–Freshwater Proximity Inventory

**Student:** Parker LeClair  
**Course:** GIST 604B – Open Source GIS  
**Module:** 6 – WebGIS with Leaflet  
**University of Arizona**  
**Semester:** Fall 2026

## Project Description

This project is an interactive WebGIS presenting a preliminary spatial inventory of freshwater features located near roads within Adirondack Park, New York. Built with Leaflet, JavaScript, and GeoJSON, the application visualizes mapped lakes, ponds, reservoirs, rivers, streams, roads, and road–waterway intersections.

The project builds on spatial analyses conducted in PostgreSQL/PostGIS and identifies freshwater features within 100 meters of selected roads to support future investigation of potential road-salt impacts.

**This is a preliminary geographic inventory, not a verified assessment of road-salt application, freshwater exposure, or environmental contamination.**

## Tools and Technologies

- **Leaflet 1.9.4** – Interactive web mapping
- **JavaScript** – GeoJSON loading, map interactions, layer controls, and feature popups
- **HTML5 and CSS3** – Webpage structure, styling, and responsive layout
- **GeoJSON** – Web-compatible vector geospatial data
- **PostgreSQL and PostGIS** – Spatial data preparation, proximity analysis, and geometry processing
- **OpenStreetMap / Geofabrik** – Roads, rivers, streams, and waterbody data
- **Git and GitHub** – Version control and project documentation
- **GitHub Pages** – Public website hosting
- **Node.js and npm** – Local development server

## What I Did

- Prepared seven GeoJSON datasets representing the Adirondack Park boundary, mapped roads, freshwater features, proximity classifications, and road–waterway intersections.
- Developed an interactive Leaflet map with OpenStreetMap basemap tiles, independent overlay controls, custom symbology, interactive feature popups, and a metric scale bar.
- Incorporated the results of PostGIS proximity analyses to distinguish complete freshwater inventories from features or segments occurring within 100 meters of selected roads.
- Added summary statistics describing river and stream proximity, approximate waterbody shoreline proximity, and mapped road–waterway geometric intersections.
- Developed a responsive webpage with a collapsible mobile-friendly legend, project documentation, methodology, data sources, and scientific limitations.

## Interactive Web Map

**[View the Adirondack Road–Freshwater Proximity Inventory](https://parkerjleclair.github.io/gist604b-webgis-leaflet-fa26/)**

The application allows users to:

- View the official Adirondack Park boundary, commonly called the Blue Line.
- Explore mapped lakes, ponds, reservoirs, rivers, and streams.
- Identify waterbodies with at least part of their mapped geometry within 100 meters of selected roads.
- Identify river and stream portions within 100 meters of selected roads.
- Explore mapped geometric intersections between roads and waterways.
- Toggle individual map layers on and off.
- View feature names, classifications, areas, lengths, and other attributes in interactive popups.
- Navigate using standard Leaflet zoom controls and a metric scale bar.
- Expand or minimize the map legend, including on mobile devices.
- Review the spatial analysis results in a three-card statistics summary.

### Map Symbology

| Feature | Symbol |
|---|---|
| Adirondack Park boundary | Navy line |
| Complete mapped waterbody inventory | Blue polygons |
| Waterbodies within 100 m of selected roads | Amber polygons |
| Complete mapped river and stream network | Blue lines |
| River and stream portions within 100 m of selected roads | Orange lines |
| Selected mapped roads | Gray lines |
| Mapped road–waterway intersections | Red markers |

The blue freshwater layers represent the complete mapped inventories. Amber and orange overlays identify features or portions meeting the 100-meter proximity criterion.

The legend can be expanded or collapsed to improve usability on smaller screens.

## Research Questions

1. Where are mapped freshwater features distributed throughout Adirondack Park?
2. Which mapped freshwater features occur within 100 meters of selected roads?
3. What percentage of mapped river and stream length is within 100 meters of selected roads?
4. What percentage of mapped waterbody boundary length is within 100 meters of selected roads?
5. Where do mapped road and waterway geometries intersect?

## Key Findings

| Metric | Result |
|---|---:|
| Mapped river and stream features | 4,732 |
| Total mapped river and stream length | 7,354.73 km |
| River and stream length within 100 m of selected roads | 1,009.59 km |
| **Percentage of mapped river and stream length within 100 m** | **13.73%** |
| Mapped waterbody polygons | 3,472 |
| Waterbody polygons within 100 m of selected roads | 963 |
| Total mapped waterbody boundary length | 7,762.95 km |
| Waterbody boundary length within 100 m of selected roads | 1,215.21 km |
| **Percentage of mapped waterbody boundary length within 100 m** | **15.65%** |
| Selected mapped road features | 14,102 |
| **Mapped road–waterway geometric intersections** | **1,344** |

Approximately **13.73% of mapped river and stream length** and **15.65% of mapped waterbody boundary length** occur within 100 meters of the selected road network.

Additionally, **963 of 3,472 mapped waterbody polygons (27.7%)** have at least some portion within 100 meters of a selected road.

The analysis also identified **1,344 geometric intersection points** between mapped road and waterway centerlines. These have not been verified as distinct physical crossings, bridges, culverts, or runoff entry locations.

These results describe spatial relationships only. They do not establish that nearby roads receive salt, that salt reaches adjacent freshwater features, or that chloride concentrations are elevated.

Waterbody boundary measurements are approximate shoreline indicators and may include island perimeters and artificial edges introduced by clipping polygons to the park boundary.

## Methodology

### 1. Data Acquisition

New York State OpenStreetMap road and freshwater datasets were obtained through Geofabrik.

The official Adirondack Park boundary was obtained from the New York State Adirondack Park Agency.

### 2. Spatial Database Preparation

Source data was imported into PostgreSQL with the PostGIS spatial extension.

Road and freshwater geometries were clipped to Adirondack Park and projected to NAD83 / UTM Zone 18N (EPSG:26918) for meter-based spatial calculations.

### 3. Road Selection

The analysis included seven OpenStreetMap road classifications:

- `motorway`
- `trunk`
- `primary`
- `secondary`
- `tertiary`
- `residential`
- `unclassified`

Other road classifications were excluded.

**The selected road network was not filtered according to salt application, seasonal access, winter maintenance practices, or treatment status.**

### 4. Spatial Proximity Analysis

A 100-meter proximity threshold was applied to the selected road network.

For rivers and streams, the analysis calculated the portions of mapped line geometries occurring within road proximity zones.

For lakes, ponds, and reservoirs, waterbody polygons were identified when any portion of the polygon occurred within 100 meters of a selected road. The complete qualifying polygon is displayed in the interactive map for geographic context.

Waterbody boundary lengths were also measured to estimate the proportion of mapped shoreline located within the 100-meter proximity zones.

Overlapping road buffers were dissolved during length calculations to avoid double-counting overlapping proximity zones.

### 5. Road–Waterway Intersections

Mapped road and waterway centerlines were spatially intersected to generate point locations.

The resulting 1,344 points represent geometric intersections only. They have not been independently verified as bridges, culverts, unique physical crossings, or road-runoff entry points.

### 6. GeoJSON Preparation

Spatial datasets were exported from PostGIS to GeoJSON using WGS84 (EPSG:4326).

Selected geometries were simplified for improved browser performance. Proximity statistics were calculated using the projected analysis geometries rather than the simplified geometries used for web display.

### 7. WebGIS Development

The interactive application was created using Leaflet and vanilla JavaScript.

GeoJSON datasets are loaded dynamically, organized into independent overlay groups, and styled according to geometry type and proximity classification.

Feature attributes are displayed in interactive popups.

The page includes responsive layouts, a collapsible map legend, and summary statistics describing the results of the spatial analysis.

## How to View / Run

### View the Published WebGIS

The application is publicly available through GitHub Pages:

**[Open the Interactive Web Map](https://parkerjleclair.github.io/gist604b-webgis-leaflet-fa26/)**

No software installation is needed to explore the published map.

### Run the Project Locally

The WebGIS is a client-side application and does not require a running PostGIS database to display the prepared GeoJSON datasets.

**Requirements:**

- Git
- Node.js and npm
- A modern web browser
- Visual Studio Code or another code editor

**1. Clone the repository**

```bash
git clone https://github.com/parkerjleclair/gist604b-webgis-leaflet-fa26.git
cd gist604b-webgis-leaflet-fa26
```

**2. Install dependencies**

```bash
npm install
```

**3. Start the development server**

```bash
npm start
```

**4. Open the application**

Visit:

http://localhost:8080

The development server must remain running while previewing the application locally.

The GitHub Pages version does not require a local development server.

## Repository Structure

```text
.
├── data/
│   ├── adirondack_all_waterbodies.geojson
│   ├── adirondack_all_waterways.geojson
│   ├── adirondack_boundary.geojson
│   ├── adirondack_road_waterway_crossings.geojson
│   ├── adirondack_roads.geojson
│   ├── adirondack_waterbodies_near_roads.geojson
│   └── adirondack_waterways_near_roads.geojson
├── css/
│   └── style.css
├── js/
│   └── map.js
├── index.html
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

### Key Files and Directories

- **`data/`** – Seven GeoJSON datasets used in the interactive map.
- **`css/style.css`** – Page styling, map legend, responsive layouts, and statistics cards.
- **`js/map.js`** – Leaflet initialization, map panes, data loading, overlay controls, symbology, popups, and interactive legend.
- **`index.html`** – Website structure, map container, project summaries, methodology, and limitations.
- **`package.json`** – Node.js project configuration and development server commands.
- **`package-lock.json`** – Locked dependency versions.
- **`.gitignore`** – Files excluded from version control.
- **`README.md`** – Project description, methodology, results, documentation, and setup instructions.

### GeoJSON Datasets

| Dataset | Geometry | Features |
|---|---|---:|
| `adirondack_all_waterbodies.geojson` | Polygon / MultiPolygon | 3,472 |
| `adirondack_all_waterways.geojson` | LineString / MultiLineString | 4,732 |
| `adirondack_boundary.geojson` | Polygon | 1 |
| `adirondack_road_waterway_crossings.geojson` | Point | 1,344 |
| `adirondack_roads.geojson` | LineString / MultiLineString | 14,102 |
| `adirondack_waterbodies_near_roads.geojson` | Polygon / MultiPolygon | 963 |
| `adirondack_waterways_near_roads.geojson` | LineString / MultiLineString | 2,116 |

All datasets use WGS84 (EPSG:4326).

## Data Sources and Attribution

**OpenStreetMap**

Roads, waterways, and waterbody polygons.

Data © OpenStreetMap contributors, licensed under the Open Database License (ODbL).

https://www.openstreetmap.org/copyright

**Geofabrik**

New York State OpenStreetMap shapefile extract.

https://download.geofabrik.de/north-america/us/new-york.html

**New York State Adirondack Park Agency**

Official Adirondack Park boundary (Blue Line).

https://apa.ny.gov/

## Data Limitations

This project is a preliminary exploratory geographic inventory.

**Data completeness and accuracy:** OpenStreetMap is community-maintained. Feature coverage, classifications, geometry, and positional accuracy vary. Mapped features and proximity relationships have not been independently field-verified.

**Winter road maintenance:** No verified records of winter salt application, seasonal road operation, highway maintenance practices, or winter closures were incorporated. Some analyzed roads may be unsalted, untreated, privately maintained, or seasonally inaccessible.

**Proximity threshold:** The 100-meter threshold is exploratory and is not a scientifically established chloride exposure boundary.

**Hydrologic connectivity:** Geographic proximity does not establish whether runoff or groundwater from a particular road reaches a nearby waterbody.

**Water-quality observations:** No chloride measurements, field sampling, or hydrologic transport modeling were used.

**Geometric interpretation:** Road–waterway intersections were identified from mapped centerlines and have not been verified as physical crossings or runoff entry points.

**Shoreline estimates:** Polygon boundary lengths may include island shorelines and artificial boundaries created during clipping. They should not be interpreted as authoritative shoreline measurements.

**Intended use:** The results are suitable for preliminary geographic screening, data exploration, and identifying locations for future investigation. They are not appropriate for regulatory decisions or conclusions about actual contamination.

## Skills Demonstrated

- Building interactive web maps with Leaflet
- Writing JavaScript to load and visualize GeoJSON
- Developing custom layer controls, symbology, and popups
- Designing responsive webpages using HTML and CSS
- Creating mobile-friendly interactive map controls
- Preparing geographic data for web mapping
- Working with coordinate reference systems and GeoJSON
- Integrating PostgreSQL/PostGIS spatial analysis outputs into WebGIS applications
- Communicating spatial statistics and methodological limitations
- Publishing and maintaining a public website using GitHub Pages

## Future Development

Potential improvements include:

- Incorporating verified winter road-maintenance and salt-application records.
- Identifying publicly documented road-salt storage facilities.
- Distinguishing year-round, seasonal, private, and winter-closed roads.
- Integrating measured chloride concentrations from water-quality monitoring programs.
- Evaluating runoff pathways, local topography, and hydrologic connectivity.
- Verifying selected road–waterway crossings and freshwater features against authoritative datasets or field observations.

## Related Project

This WebGIS builds on the spatial analysis completed for GIST 604B Assignment 5:

**[OpenStreetMap and PostGIS Spatial Analysis](https://github.com/parkerjleclair/gist604b-osm-postgis-fa26)**

That repository contains the spatial SQL analyses and Jupyter notebooks used to investigate mapped freshwater proximity to roads in Adirondack Park.

---

**Project purpose:** Support preliminary geographic exploration of potential road–freshwater interactions within Adirondack Park while clearly distinguishing geographic proximity from verified environmental exposure.

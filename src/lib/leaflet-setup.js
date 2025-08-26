// src/lib/leaflet-setup.js
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Import the images from the Leaflet package so Vite bundles/serves them correctly
import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker1x from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: marker2x,
  iconUrl: marker1x,
  shadowUrl: markerShadow,
});

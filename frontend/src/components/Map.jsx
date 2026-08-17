import { useCallback, useContext, useEffect, useState } from "react";

import { AppContext } from "../contexts/contextAPI";
import loadGoogleMaps from "../utils/loadGoogleMaps";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function Map() {
  const { selectedSubstation, setMapInstance, setMapLoaded } =
    useContext(AppContext);
  const [map, setMap] = useState(null);
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;

    loadGoogleMaps(GOOGLE_MAPS_API_KEY)
      .then(() => {
        if (isActive) {
          setIsGoogleMapsLoaded(true);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (isActive) {
          setLoadError(error.message);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const initMap = useCallback((location) => {
    const mapsApi = window.google?.maps;
    if (!mapsApi || !selectedSubstation) {
      return;
    }

    const nextMap = new mapsApi.Map(document.getElementById("map"), {
      center: location,
      zoom: 15,
      mapTypeId: "satellite",
    });

    new mapsApi.Marker({
      position: location,
      map: nextMap,
      title: selectedSubstation.SS_NAME,
    });

    setMap(nextMap);
    setMapInstance(nextMap);
    setMapLoaded(true);
  }, [selectedSubstation, setMapInstance, setMapLoaded]);

  useEffect(() => {
    if (
      isGoogleMapsLoaded &&
      window.google?.maps &&
      map === null &&
      selectedSubstation
    ) {
      initMap({ lat: selectedSubstation.lat, lng: selectedSubstation.lon });
    }
  }, [initMap, isGoogleMapsLoaded, map, selectedSubstation]);

  if (loadError) {
    return (
      <div className="map-load-state map-load-error" role="alert">
        <strong>Google Maps could not be loaded.</strong>
        <span>{loadError}</span>
      </div>
    );
  }

  if (!isGoogleMapsLoaded) {
    return (
      <div className="map-load-state" role="status">
        Loading Google Maps...
      </div>
    );
  }

  return (
    <div
      id="map"
      style={{ width: "100%", height: "70vh", position: "relative" }}
    />
  );
}

export default Map;

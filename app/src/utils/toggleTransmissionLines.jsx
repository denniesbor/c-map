import { getColor } from "./utils";

// Function to display transmission lines
export function displayTransmissionLines(
  connected_tl_id,
  transmissionLinesLayer,
  allTransmissionLines,
  map
) {
  // Add safety checks
  if (!connected_tl_id || !allTransmissionLines || !map) {
    console.warn("Missing required parameters for displayTransmissionLines:", {
      hasConnectedLineIds: !!connected_tl_id,
      hasAllTransmissionLines: !!allTransmissionLines,
      hasMap: !!map
    });
    return null;
  }

  // Check if allTransmissionLines has the expected structure
  if (!allTransmissionLines.features || !Array.isArray(allTransmissionLines.features)) {
    console.warn("allTransmissionLines is missing features array:", allTransmissionLines);
    return null;
  }

  if (transmissionLinesLayer) {
    transmissionLinesLayer.setMap(null);
  }
  
  transmissionLinesLayer = new google.maps.Data();
  
  // Safe access to connected_tl_id
  const lineIds = Array.isArray(connected_tl_id) ? connected_tl_id : [];
  
  const filteredLines = allTransmissionLines.features.filter((line) =>
    line.properties && line.properties.line_id && 
    lineIds.includes(line.properties.line_id)
  );
  
  if (filteredLines.length === 0) {
    console.log("No matching transmission lines found");
    return null;
  }
  
  transmissionLinesLayer.addGeoJson({
    type: "FeatureCollection",
    features: filteredLines,
  });
  
  // Set the style of the transmission lines based on their voltage
  transmissionLinesLayer.setStyle((feature) => {
    const voltage = feature.getProperty("VOLTAGE");
    const color = getColor(voltage);
    return {
      strokeColor: color,
      strokeWeight: 2,
    };
  });
  
  transmissionLinesLayer.setMap(map);
  return transmissionLinesLayer;
}

// Function to toggle transmission lines
export function toggleTransmissionLines(
  connected_tl_id,
  currentTransmissionLinesLayer,
  allTransmissionLines,
  map,
  isChecked,
  setTransmissionLinesLayer
) {
  // Add safety checks
  if (!connected_tl_id || !allTransmissionLines || !map) {
    console.warn("Missing required parameters for toggleTransmissionLines:", {
      hasConnectedLineIds: !!connected_tl_id,
      hasAllTransmissionLines: !!allTransmissionLines,
      hasMap: !!map
    });
    return;
  }
  
  if (isChecked) {
    try {
      currentTransmissionLinesLayer = displayTransmissionLines(
        connected_tl_id,
        currentTransmissionLinesLayer,
        allTransmissionLines,
        map
      );
    } catch (error) {
      console.error("Error displaying transmission lines:", error);
      currentTransmissionLinesLayer = null;
    }
  } else {
    if (currentTransmissionLinesLayer) {
      currentTransmissionLinesLayer.setMap(null);
      currentTransmissionLinesLayer = null;
    }
  }
  
  setTransmissionLinesLayer(currentTransmissionLinesLayer);
}
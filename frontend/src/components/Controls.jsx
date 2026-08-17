import React, { useEffect, useContext, useState } from "react";
import { AppContext } from "../contexts/contextAPI";
import { updateMapCenter } from "../utils/updateMapCenter";
import { toggleTransmissionLines } from "../utils/toggleTransmissionLines";
import SubstationFilter from "./SubstationFilter";
import { getCurrentUser } from "../services/authService";

/**
 * Controls component that handles the selection and interaction of regions, substations, and toggling of transmission lines.
 *
 * @component
 * @returns {JSX.Element} Controls component.
 */
const Controls = () => {
  /**
   * Destructuring the required values from the AppContext.
   */
  const {
    data,
    mapInstance,
    transmissionLinesLayer,
    allTransmissionLines,
    selectedRegion,
    setSelectedRegion,
    selectedSubstation,
    setSelectedSubstation,
    currentMarkers,
    setCurrentMarkers,
    setTransmissionLinesLayer,
    setEditSubstationMarkers,
    toggleLinesChecked,
    setToggleLinesChecked,
    isLoggedIn,
    markers,
    setMarkers
  } = useContext(AppContext);

  /**
   * State to track if the component has been initialized.
   */
  const [isInitialized, setIsInitialized] = useState(false);
  
  // State to track login status locally
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);

  /**
   * useEffect hook to initialize the component when data is available and it hasn't been initialized yet.
   */
  useEffect(() => {
    if (data && !isInitialized) {
      initializeFromURL();
      setIsInitialized(true);
    }
  }, [data, isInitialized]);

  // Check login status on component mount
  useEffect(() => {
    const checkLoginStatus = () => {
      const currentUser = getCurrentUser();
      setIsUserLoggedIn(!!currentUser && !!currentUser.access);
    };
    
    checkLoginStatus();
    
    // Set up an interval to check login status periodically
    const interval = setInterval(checkLoginStatus, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // Update based on isLoggedIn from context if it changes
  useEffect(() => {
    setIsUserLoggedIn(isLoggedIn);
  }, [isLoggedIn]);

  useEffect(() => {
    // Only run if data changes and we're already initialized
    if (data && isInitialized) {
      // // console.log("Controls: Data changed after initialization, repopulating dropdowns");
      // Preserve the current selections if possible
      populateRegions(selectedRegion, selectedSubstation?.SS_ID);
      populateValidationDropdown();
    }
  }, [data]); // Only depend on data changes

  useEffect(() => {
    // Set default checkbox states
    setToggleLinesChecked(true);
    setEditSubstationMarkers(true);
    
    // Update the checkbox element states to match
    if (document.getElementById("toggleLines")) {
      document.getElementById("toggleLines").checked = true;
    }
    
    if (document.getElementById("toggleSubstationLabels")) {
      document.getElementById("toggleSubstationLabels").checked = true;
    }
  }, []);

  useEffect(() => {
    // Show transmission lines by default when a substation is selected
    if (
      selectedSubstation && 
      mapInstance && 
      allTransmissionLines && 
      toggleLinesChecked &&
      selectedSubstation.connected_tl_id && 
      Array.isArray(selectedSubstation.connected_tl_id) &&
      isUserLoggedIn // Only show transmission lines if user is logged in
    ) {
      // console.log("Showing transmission lines for initial substation");
      toggleTransmissionLines(
        selectedSubstation.connected_tl_id,
        transmissionLinesLayer,
        allTransmissionLines,
        mapInstance,
        true,
        setTransmissionLinesLayer
      );
    }
  }, [selectedSubstation, mapInstance, allTransmissionLines, isUserLoggedIn]);

  /**
   * Updates the URL with the provided parameters.
   *
   * @param {Object} params - The parameters to update the URL with.
   */
  const updateURL = (params) => {
    const searchParams = new URLSearchParams(window.location.search);
    Object.entries(params).forEach(([key, value]) => {
      searchParams.set(key, value);
    });
    const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
    window.history.pushState({ path: newUrl }, "", newUrl);
  };

  /**
   * Initializes the component based on the URL parameters.
   */
  const initializeFromURL = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const regionParam = urlParams.get("region");
    const substationIdParam = urlParams.get("substationid");

    if (regionParam) {
      setSelectedRegion(regionParam);
      populateRegions(regionParam, substationIdParam);
      populateValidationDropdown();
    } else {
      populateRegions(null, substationIdParam);
    }
  };

  /**
   * Populates the regions dropdown based on the data.
   *
   * @param {string} defaultRegion - The default region to select.
   * @param {string} defaultSubstationId - The default substation ID to select.
   */
  const populateRegions = (
    defaultRegion = null,
    defaultSubstationId = null
  ) => {
    const regionDropdown = document.getElementById("regionDropdown");
    if (!regionDropdown) return; // Guard against null element

    regionDropdown.innerHTML = ""; // Clear existing options
    const regions = [...new Set(data.map((item) => item.REGION))];
    regions.forEach((region) => {
      const option = document.createElement("option");
      option.value = region;
      option.text = region;
      regionDropdown.add(option);
    });

    // Set default region to the URL param, 'PJM' if it exists, or the first available region
    const selectedRegion =
      defaultRegion || (regions.includes("PJM") ? "PJM" : regions[0]);
    regionDropdown.value = selectedRegion;
    setSelectedRegion(selectedRegion);

    populateSubstations(selectedRegion, defaultSubstationId);
  };

  /**
   * Populates the substations dropdown based on the selected region.
   *
   * @param {string} selectedRegion - The selected region.
   * @param {string} defaultSubstationId - The default substation ID to select.
   */
  const populateSubstations = (selectedRegion, defaultSubstationId = null) => {
    // console.log("Populating substations for region:", selectedRegion);
    // console.log("Default substation ID:", defaultSubstationId);
    
    const ssDropdown = document.getElementById("ssDropdown");
    if (!ssDropdown) return; // Guard against null element
    
    ssDropdown.innerHTML = "";

    const substations = data.filter((item) => item.REGION === selectedRegion);
    // console.log(`Found ${substations.length} substations for region ${selectedRegion}`);

    substations.forEach((substation, index) => {
      const option = document.createElement("option");
      option.value = JSON.stringify(substation);
      option.text = `${index + 1}) ${substation.SS_ID}`;
      ssDropdown.add(option);
    });

    // Convert both to strings for comparison to handle mixed types
    let selectedSubstation;
    if (defaultSubstationId) {
      // console.log("Looking for substation with ID:", defaultSubstationId);
      selectedSubstation = substations.find((s) => 
        String(s.SS_ID) === String(defaultSubstationId)
      );
      if (selectedSubstation) {
        // console.log("Found matching substation:", selectedSubstation);
        ssDropdown.value = JSON.stringify(selectedSubstation);
      }
    }

    if (!selectedSubstation && substations.length > 0) {
      selectedSubstation = substations[0];
    }

    if (selectedSubstation) {
      setSelectedSubstation(selectedSubstation);
      updateMapCenter(
        mapInstance,
        selectedSubstation,
        currentMarkers,
        setCurrentMarkers
      );
      updateURL({
        region: selectedRegion,
        substationid: selectedSubstation.SS_ID,
      });
    }
  };

  /**
   * Populates the validation dropdown based on the selected region.
   */
  // Implement a simple seeded random number generator
  class SeededRandom {
    constructor(seed) {
      this.seed = seed;
    }

    // Generate a random number between 0 and 1
    random() {
      const x = Math.sin(this.seed++) * 10000;
      return x - Math.floor(x);
    }
  }

  // Use the current date as the seed
  const seed = new Date().getMonth() + new Date().getFullYear() * 12;
  const seededRandom = new SeededRandom(seed);

  const populateValidationDropdown = () => {
    const validationDropdown = document.getElementById("validationDropdown");
    if (!validationDropdown) return; // Guard against null element
    
    validationDropdown.innerHTML = "";

    // Randomly select 300 substations from all regions using the seeded random
    const selectedSubstations = getRandomSubset(data, 300, seededRandom);

    selectedSubstations.forEach((substation, index) => {
      const option = document.createElement("option");
      option.value = JSON.stringify(substation);
      option.text = `${index + 1}) ${substation.SS_ID} (${substation.REGION})`;
      validationDropdown.add(option);
    });
  };

  // Modified helper function to use the seeded random number generator
  const getRandomSubset = (array, size, seededRandom) => {
    let shuffled = array.slice(0),
      i = array.length,
      temp,
      index;
    while (i--) {
      index = Math.floor(seededRandom.random() * (i + 1));
      temp = shuffled[index];
      shuffled[index] = shuffled[i];
      shuffled[i] = temp;
    }
    return shuffled.slice(0, size);
  };

  /**
   * Event handler for region dropdown change.
   *
   * @param {Event} event - The change event.
   */
  const handleRegionChange = (event) => {
    const selectedRegion = event.target.value;
    setSelectedRegion(selectedRegion);
    populateSubstations(selectedRegion);
    updateURL({ region: selectedRegion });
  };

  /**
   * Event handler for substation dropdown change.
   *
   * @param {Event} event - The change event.
   */
  const handleSubstationChange = (event) => {
    const selectedSubstation = JSON.parse(event.target.value);
    setSelectedSubstation(selectedSubstation);
    updateMapCenter(
      mapInstance,
      selectedSubstation,
      currentMarkers,
      setCurrentMarkers
    );
    
    // Only show transmission lines if the user is logged in
    if (toggleLinesChecked && isUserLoggedIn) {
      toggleTransmissionLines(
        selectedSubstation.connected_tl_id,
        transmissionLinesLayer,
        allTransmissionLines,
        mapInstance,
        true,
        setTransmissionLinesLayer
      );
    }
    
    updateURL({
      region: selectedRegion,
      substationid: selectedSubstation.SS_ID,
    });
  };

  /**
   * Event handler for toggle lines checkbox change.
   *
   * @param {Event} event - The change event.
   */
  const handleToggleLines = (event) => {
    if (!isUserLoggedIn) {
      event.preventDefault();
      // Reset the checkbox to its previous state
      event.target.checked = toggleLinesChecked;
      
      // Display a message to the user
      alert("Please log in to toggle transmission lines");
      return;
    }
    
    const isChecked = event.target.checked;
    setToggleLinesChecked(isChecked);
    
    if (
      selectedSubstation && 
      selectedSubstation.connected_tl_id && 
      Array.isArray(selectedSubstation.connected_tl_id) &&
      allTransmissionLines
    ) {
      toggleTransmissionLines(
        selectedSubstation.connected_tl_id,
        transmissionLinesLayer,
        allTransmissionLines,
        mapInstance,
        isChecked,
        setTransmissionLinesLayer
      );
    }
  };

  /**
   * Event handler for toggle substation labels checkbox change.
   *
   * @param {Event} event - The change event.
   */
  const handleToggleSubstationLabels = (event) => {
    if (!isUserLoggedIn) {
      event.preventDefault();
      // Reset the checkbox to its previous state
      event.target.checked = !event.target.checked;
      
      // Display a message to the user
      alert("Please log in to toggle substation labels");
      return;
    }
    
    const isChecked = event.target.checked;
    setEditSubstationMarkers(isChecked);
  };

  return (
    <div id="controls">
      <select id="regionDropdown" onChange={handleRegionChange}></select>
      <select id="ssDropdown" onChange={handleSubstationChange}></select>
      <select
        id="validationDropdown"
        onChange={handleSubstationChange}
      ></select>
      <label className={!isUserLoggedIn ? "disabled-control" : ""}>
        <input 
          type="checkbox" 
          id="toggleLines" 
          onChange={handleToggleLines} 
          defaultChecked={true}
          disabled={!isUserLoggedIn}
        />{" "}
        Show Transmission Lines {!isUserLoggedIn && <span className="login-required">(Login Required)</span>}
      </label>
      <label className={!isUserLoggedIn ? "disabled-control" : ""}>
        <input
          type="checkbox"
          id="toggleSubstationLabels"
          onChange={handleToggleSubstationLabels}
          defaultChecked={true}
          disabled={!isUserLoggedIn}
        />{" "}
        Add/Edit Substation Labels {!isUserLoggedIn && <span className="login-required">(Login Required)</span>}
      </label>
      {/* Filter section */}
      <div className="filter-section">
        <h4>Filter Substations</h4>
        <SubstationFilter />
      </div>
    </div>
  );
};

export default Controls;
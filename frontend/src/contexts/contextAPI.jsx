import { createContext, useEffect, useState } from "react";
import PropTypes from "prop-types";

import useFetchData from "../hooks/useFetchData";
import { filterSubstations } from "../utils/substationFilter";

export const AppContext = createContext();

export const ContextProvider = ({ children }) => {
  const [data, setData] = useState(null);
  const [oldData, setOldData] = useState(null); // Add this to store original data
  const [newData, setNewData] = useState(null); // Add this to store new data
  const [filterType, setFilterType] = useState("all"); // Add this for filtering
  const [loading, setLoading] = useState(true);
  const [mapInstance, setMapInstance] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [transmissionLinesLayer, setTransmissionLinesLayer] = useState(null);
  const [allTransmissionLines, setAllTransmissionLines] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedSubstation, setSelectedSubstation] = useState(null);
  const [currentMarkers, setCurrentMarkers] = useState([]);
  const [markers, setMarkers] = useState({});
  const [markerMessage, setMarkerMessage] = useState("");
  const [isOverlayVisible, setOverlayVisible] = useState(false);
  const [downloadChecked, setDownloadChecked] = useState(true);
  const [sendToDatabaseChecked, setSendToDatabaseChecked] = useState(true);
  const [allowEmptyChecked, setAllowEmptyChecked] = useState(false);
  const [editSubstationMarkers, setEditSubstationMarkers] = useState(true);
  const [toggleLinesChecked, setToggleLinesChecked] = useState(true);
  const [previousSubstation, setPreviousSubstation] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [currentMarkerKey, setCurrentMarkerKey] = useState(null);
  // Set temporary state for markers added to the map
  const [tempMarkers, setTempMarkers] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem("user"))?.access);
    } catch {
      localStorage.removeItem("user");
      return false;
    }
  });


  const dataUrl =
    "https://gist.githubusercontent.com/denniesbor/81dfc2b05d3c7ee0f02dfc20ec15dce8/raw/a9c6c3b0f9fdc604d4884ded950b1d5035c90e22/tm_ss_df_gt_300v.json";
  const transmissionLinesUrl =
    "https://gist.githubusercontent.com/denniesbor/f55327cd9a7ba2c7da2725c5b03b17f0/raw/ece03a294a758201597da9c80a50759726425b09/tm_lines_within_ferc.geojson";

  const newDataUrl = "https://gist.githubusercontent.com/denniesbor/1995b4beb47cf88420893db7705f5981/raw/2a12bc50ecc85ab0b8539de3403934baed7e53ff/substations_array.json";


  useFetchData(dataUrl, setOldData); 
  useFetchData(newDataUrl, setNewData); // New data (unmarked)
  useFetchData(transmissionLinesUrl, setAllTransmissionLines);
  
  
  // Apply filtering when datasets or filter changes
  useEffect(() => {
    if (oldData && newData) {
      // console.log("Both datasets loaded - initial setup");
      // Don't filter here - just set loading status
      setLoading(false);
    } else if (oldData) {
      setData(oldData);
      setLoading(false);
    } else if (newData) {
      setData(newData);
      setLoading(false);
    }
  }, [oldData, newData]); // No filterType dependency here

  // Separate effect just for filtering when filterType changes
  useEffect(() => {
    if (oldData && newData) {
      // console.log("Applying filter:", filterType);
      const filteredData = filterSubstations(oldData, newData, filterType);
      setData(filteredData);
    }
  }, [filterType, oldData, newData]);
  return (
    <AppContext.Provider
      value={{
        dataUrl,
        transmissionLinesUrl,
        data,
        setData,
        loading,
        mapInstance,
        setMapInstance,
        mapLoaded,
        setMapLoaded,
        transmissionLinesLayer,
        setTransmissionLinesLayer,
        allTransmissionLines,
        setAllTransmissionLines,
        selectedRegion,
        selectedSubstation,
        setSelectedRegion,
        setSelectedSubstation,
        currentMarkers,
        setCurrentMarkers,
        markers,
        setMarkers,
        markerMessage,
        setMarkerMessage,
        isOverlayVisible,
        setOverlayVisible,
        downloadChecked,
        setDownloadChecked,
        sendToDatabaseChecked,
        setSendToDatabaseChecked,
        allowEmptyChecked,
        setAllowEmptyChecked,
        editSubstationMarkers,
        setEditSubstationMarkers,
        toggleLinesChecked,
        setToggleLinesChecked,
        previousSubstation,
        setPreviousSubstation,
        username,
        setUsername,
        password,
        setPassword,
        currentMarkerKey,
        setCurrentMarkerKey,
        tempMarkers,
        setTempMarkers,
        isLoggedIn,
        setIsLoggedIn,
        filterType,
        setFilterType,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

ContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

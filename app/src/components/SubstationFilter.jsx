// components/SubstationFilter.jsx
import React, { useContext } from "react";
import { AppContext } from "../contexts/contextAPI";

const SubstationFilter = () => {
  const { filterType, setFilterType } = useContext(AppContext);

const handleFilterChange = (value) => {
  // console.log("Filter changing to:", value); // Add this to debug
  setFilterType(value);
};
  
  return (
    <div className="filter-options">
      <label>
        <input
          type="radio"
          name="filter"
          value="all"
          checked={filterType === "all"}
          onChange={() => handleFilterChange("all")}
        />
        All
      </label>
      <label>
        <input
          type="radio"
          name="filter"
          value="oldOnly"
          checked={filterType === "oldOnly"}
          onChange={() => handleFilterChange("oldOnly")}
        />
        Original
      </label>
      <label>
        <input
          type="radio"
          name="filter"
          value="newOnly"
          checked={filterType === "newOnly"}
          onChange={() => handleFilterChange("newOnly")}
        />
        New
      </label>
      <label>
        <input
          type="radio"
          name="filter"
          value="updated"
          checked={filterType === "updated"}
          onChange={() => handleFilterChange("updated")}
        />
        Updated
      </label>
    </div>
  );
};

export default SubstationFilter;
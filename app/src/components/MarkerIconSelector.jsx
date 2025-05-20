import React, { useState, useEffect } from "react";

const MarkerIconSelector = ({
  onSelectMarker,
  onAddMarker,
  currentMarkerKey,
  selectedSubstation,
  markers,
  markerData
}) => {
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [customDetails, setCustomDetails] = useState({
    name: "Other",
    type: "",
    description: ""
  });
  const [markerIcons, setMarkerIcons] = useState({});
  
  // Build marker icons data from markerData on component mount
  useEffect(() => {
    if (markerData) {
      const icons = buildMarkerIcons(markerData);
      setMarkerIcons(icons);
      
      // Set first category as active by default
      const categories = Object.keys(icons);
      if (categories.length > 0 && !activeCategory) {
        setActiveCategory(categories[0]);
      }
    }
  }, [markerData]);

  // Select category
  const handleCategorySelect = (category) => {
    setActiveCategory(category);
    setSelectedIcon(null);
  };

  // Handle icon selection
  const handleIconSelect = (category, icon) => {
    setSelectedIcon(icon);
    
    // Call parent function with complete information
    onSelectMarker({
      name: category,
      attributes: icon.attributes
    });
  };

  // Handle custom (Other) input changes
  const handleCustomInputChange = (e) => {
    const { name, value } = e.target;
    setCustomDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle custom marker addition
  const handleCustomAddMarker = () => {
    onSelectMarker({
      name: "Other",
      attributes: {
        name: customDetails.name,
        type: customDetails.type,
        description: customDetails.description
      }
    });
  };

  // This function builds icon data from your existing markerData
  const buildMarkerIcons = (markerData) => {
    // Your existing buildMarkerIcons function
    const icons = {};
    
    Object.keys(markerData).forEach(category => {
      if (category === "Other") {
        icons[category] = { isCustom: true };
        return;
      }
      
      icons[category] = { icons: [] };
      const options = markerData[category];
      
      if (options.type) {
        if (Array.isArray(options.type)) {
          options.type.forEach(type => {
            icons[category].icons.push({
              id: `${category.toLowerCase()}-${type.toLowerCase().replace(/\s+/g, '-')}`,
              label: type,
              attributes: { type },
              icon: getIconForType(category, type)
            });
          });
        }
      } else if (category === "Transformer") {
        const types = options.type || [];
        const roles = options.role || [];
        const insulatives = options.insulative || [];
        
        types.forEach(type => {
          roles.forEach(role => {
            insulatives.forEach(insulative => {
              icons[category].icons.push({
                id: `${type.toLowerCase()}-${role.toLowerCase()}-${insulative.toLowerCase()}`.replace(/\s+/g, '-'),
                label: `${type} ${role} (${insulative})`,
                attributes: { type, role, insulative },
                icon: getIconForType(category, type)
              });
            });
          });
        });
      } else {
        icons[category].icons = Object.keys(options).flatMap(attrName => {
          if (Array.isArray(options[attrName])) {
            return options[attrName].map(attrValue => {
              const attributes = {};
              attributes[attrName] = attrValue;
              return {
                id: `${category.toLowerCase()}-${attrValue.toLowerCase().replace(/\s+/g, '-')}`,
                label: attrValue,
                attributes,
                icon: getIconForType(category, attrValue)
              };
            });
          }
          return [];
        });
      }
    });
    
    return icons;
  };

  // Helper function for icon representation
  const getIconForType = (category, type) => {
    // Your existing getIconForType function
    const icons = {
      "Transformer": {
        "Single Phase": "🔵", 
        "Three Phase": "🔵",
        "default": "🔵"
      },
      "Circuit Breaker": {
        "default": "🟢"
      },
      "Power Lines": {
        "default": "🟣"
      },
      "Controls": {
        "default": "🟤"
      },
      "Reactors": {
        "default": "🟠"
      },
      "Alt. Energy": {
        "default": "🟡"
      },
      "Other": {
        "default": "🔴"
      }
    };
    
    return icons[category]?.[type] || icons[category]?.default || "⚪";
  };

  return (
    <div className="marker-icon-selector">
      {/* Category tabs at top */}
      <div className="category-tabs">
        {Object.keys(markerIcons).map(category => (
          <div 
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => handleCategorySelect(category)}
          >
            {category}
          </div>
        ))}
      </div>
      
      {/* Active category content */}
      {activeCategory && (
        <div className="category-content">
          {activeCategory === "Other" ? (
            // Custom form for "Other" category
            <div className="custom-marker-form">
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={customDetails.name}
                onChange={handleCustomInputChange}
              />
              <input
                type="text"
                name="type"
                placeholder="Type"
                value={customDetails.type}
                onChange={handleCustomInputChange}
              />
              <textarea
                name="description"
                placeholder="Description"
                value={customDetails.description}
                onChange={handleCustomInputChange}
              />
              <button 
                onClick={handleCustomAddMarker}
                disabled={!customDetails.name || !customDetails.type}
                className="markers-btn"
              >
                Select Custom Marker
              </button>
            </div>
          ) : (
            // Icon grid for standard categories
            <div className="icon-grid">
              {markerIcons[activeCategory]?.icons?.map(icon => (
                <div 
                  key={icon.id} 
                  className={`icon-item ${selectedIcon?.id === icon.id ? 'selected' : ''}`}
                  onClick={() => handleIconSelect(activeCategory, icon)}
                  title={icon.label}
                >
                  <div className="icon">{icon.icon}</div>
                  <div className="icon-label">{icon.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action toolbar at bottom */}
      <div className="marker-actions-toolbar">
        <div className="marker-help-text">
          {!currentMarkerKey ? 
            "Select marker, click map to place" :
            "Click 'Add' to confirm selection"
          }
        </div>
        
        {selectedIcon && currentMarkerKey && (
          <button
            onClick={onAddMarker}
            className="add-marker-btn"
          >
            Add
          </button>
        )}
      </div>
    </div>
  );
};

export default MarkerIconSelector;
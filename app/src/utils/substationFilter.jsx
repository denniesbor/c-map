// utils/substationFilter.js
export const filterSubstations = (oldData, newData, filterType) => {
  console.log("filterSubstations called with:", {
    oldDataLength: oldData?.length,
    newDataLength: newData?.length,
    filterType
  });
  
  if (!oldData || !newData) {
    console.log("Missing data, returning early");
    return oldData || newData || [];
  }
  
  // Check data types
  console.log("Data types:", {
    oldDataType: Array.isArray(oldData) ? "array" : typeof oldData,
    newDataType: Array.isArray(newData) ? "array" : typeof newData
  });
  
  // Sample items and their ID types
  console.log("Sample data types:", {
    oldFirstID: oldData[0]?.SS_ID, 
    oldFirstIDType: typeof oldData[0]?.SS_ID,
    newFirstID: newData[0]?.SS_ID,
    newFirstIDType: typeof newData[0]?.SS_ID
  });
  
  // Create lookups for faster comparison, converting IDs to strings for consistency
  const oldLookup = {};
  let oldItemsProcessed = 0;
  oldData.forEach(item => {
    if (item && item.SS_ID !== undefined) {
      // Convert ID to string
      const stringId = String(item.SS_ID);
      oldLookup[stringId] = item;
      oldItemsProcessed++;
    }
  });
  
  const newLookup = {};
  let newItemsProcessed = 0;
  newData.forEach(item => {
    if (item && item.SS_ID !== undefined) {
      // Convert ID to string
      const stringId = String(item.SS_ID);
      newLookup[stringId] = item;
      newItemsProcessed++;
    }
  });
  
  console.log("Lookup objects created:", {
    oldLookupSize: Object.keys(oldLookup).length,
    oldItemsProcessed,
    newLookupSize: Object.keys(newLookup).length,
    newItemsProcessed
  });
  
  // Check for lookup issues
  if (oldItemsProcessed !== oldData.length) {
    console.warn(`Some oldData items skipped: ${oldData.length - oldItemsProcessed} items`);
    // Sample a skipped item
    const skippedItem = oldData.find(item => item.SS_ID === undefined);
    console.warn("Sample skipped oldData item:", skippedItem);
  }
  
  if (newItemsProcessed !== newData.length) {
    console.warn(`Some newData items skipped: ${newData.length - newItemsProcessed} items`);
    // Sample a skipped item
    const skippedItem = newData.find(item => item.SS_ID === undefined);
    console.warn("Sample skipped newData item:", skippedItem);
  }
  
  // Find matches and distinct items
  const matchCount = Object.keys(oldLookup).filter(id => newLookup[id]).length;
  console.log(`Found ${matchCount} matching substations between datasets`);
  
  let result;
  
  switch (filterType) {
    case 'oldOnly':
      // Return substations that exist ONLY in the old data
      result = oldData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return !newLookup[String(item.SS_ID)];
      });
      console.log(`'oldOnly' filter returned ${result.length} substations`);
      return result;
      
    case 'newOnly':
      // Return substations that exist ONLY in the new data
      result = newData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return !oldLookup[String(item.SS_ID)];
      });
      console.log(`'newOnly' filter returned ${result.length} substations`);
      return result;
      
    case 'updated':
      // Return substations that exist in BOTH datasets
      result = newData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return oldLookup[String(item.SS_ID)];
      });
      console.log(`'updated' filter returned ${result.length} substations`);
      return result;
      
    case 'all':
    default:
      // Return all substations, preferring new data when duplicates exist
      const allResult = [...newData];
      let uniqueOldItemsAdded = 0;
      
      // Add old substations that aren't in new data
      oldData.forEach(item => {
        if (item && item.SS_ID !== undefined && !newLookup[String(item.SS_ID)]) {
          allResult.push(item);
          uniqueOldItemsAdded++;
        }
      });
      
      console.log(`'all' filter returned ${allResult.length} substations (${newData.length} from new + ${uniqueOldItemsAdded} unique from old)`);
      return allResult;
  }
};
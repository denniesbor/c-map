// utils/substationFilter.js
export const filterSubstations = (oldData, newData, filterType) => {
  
  if (!oldData || !newData) {
    console.log("Missing data, returning early");
    return oldData || newData || [];
  }

  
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
  
  let result;
  
  switch (filterType) {
    case 'oldOnly':
      // Return substations that exist ONLY in the old data
      result = oldData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return !newLookup[String(item.SS_ID)];
      });

      return result;
      
    case 'newOnly':
      // Return substations that exist ONLY in the new data
      result = newData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return !oldLookup[String(item.SS_ID)];
      });

      return result;
      
    case 'updated':
      // Return substations that exist in BOTH datasets
      result = newData.filter(item => {
        if (!item || item.SS_ID === undefined) return false;
        return oldLookup[String(item.SS_ID)];
      });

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
      
      return allResult;
  }
};
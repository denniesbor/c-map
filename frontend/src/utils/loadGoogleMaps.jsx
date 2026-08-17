const GOOGLE_MAPS_SCRIPT_ID = "cmap-google-maps-script";
const GOOGLE_MAPS_TIMEOUT_MS = 20_000;

let googleMapsPromise = null;

const isGoogleMapsReady = () => Boolean(window.google?.maps);

const loadGoogleMaps = (apiKey) => {
  if (isGoogleMapsReady()) {
    return Promise.resolve();
  }

  if (!apiKey) {
    return Promise.reject(
      new Error("VITE_GOOGLE_MAPS_API_KEY is missing from the frontend environment.")
    );
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  const staleScript = document.querySelector(
    `#${GOOGLE_MAPS_SCRIPT_ID}, script[src*="maps.googleapis.com/maps/api/js"]`
  );
  staleScript?.remove();

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const callbackName = `__cmapGoogleMapsReady_${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
    let timeoutId;

    const clearLoader = () => {
      window.clearTimeout(timeoutId);
      delete window[callbackName];
    };

    const rejectLoad = (message) => {
      clearLoader();
      script.remove();
      reject(new Error(message));
    };

    window[callbackName] = () => {
      if (!isGoogleMapsReady()) {
        rejectLoad("Google Maps loaded without the expected maps library.");
        return;
      }
      clearLoader();
      resolve();
    };

    const parameters = new URLSearchParams({
      key: apiKey,
      libraries: "geometry,drawing,places",
      loading: "async",
      callback: callbackName,
      v: "weekly",
    });

    script.id = GOOGLE_MAPS_SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?${parameters}`;
    script.async = true;
    script.onerror = () => rejectLoad("Google Maps could not be downloaded.");

    timeoutId = window.setTimeout(
      () => rejectLoad("Google Maps did not become ready within 20 seconds."),
      GOOGLE_MAPS_TIMEOUT_MS
    );

    document.head.appendChild(script);
  }).catch((error) => {
    googleMapsPromise = null;
    throw error;
  });

  return googleMapsPromise;
};

export default loadGoogleMaps;

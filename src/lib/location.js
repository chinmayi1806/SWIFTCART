const STORAGE_KEY = "swiftcart-live-location";

function joinReadable(parts) {
  return parts.filter(Boolean).join(", ");
}

function buildDeliveryLabel(address, fallbackLabel) {
  const city = address.city || address.town || address.village || address.suburb || address.county;
  const postcode = address.postcode || "";
  const primary = [city, postcode].filter(Boolean).join(" ");
  return primary || fallbackLabel || "your area";
}

function buildAddressLine(address, fallbackLine) {
  return (
    joinReadable([
      address.road || address.neighbourhood || address.suburb,
      address.city || address.town || address.village,
      address.state,
      address.country,
    ]) || fallbackLine || "Live delivery estimates enabled for your area."
  );
}

export function getStoredLocation() {
  if (typeof window === "undefined") {
    return {
      status: "idle",
      deliveryLabel: "Bengaluru 560001",
      addressLine: "Use your live location for local delivery updates.",
    };
  }

  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    if (stored?.deliveryLabel && stored?.addressLine) {
      return stored;
    }
  } catch {
    // Ignore malformed local storage values.
  }

  return {
    status: "idle",
    deliveryLabel: "Bengaluru 560001",
    addressLine: "Use your live location for local delivery updates.",
  };
}

function persistLocation(location) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
}

async function reverseGeocode(latitude, longitude) {
  const endpoint = new URL("https://nominatim.openstreetmap.org/reverse");
  endpoint.search = new URLSearchParams({
    format: "jsonv2",
    lat: String(latitude),
    lon: String(longitude),
    zoom: "18",
    addressdetails: "1",
  }).toString();

  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json",
      "Accept-Language": typeof navigator !== "undefined" ? navigator.language : "en",
    },
  });

  if (!response.ok) {
    throw new Error("Could not reverse geocode the current location.");
  }

  const data = await response.json();
  const fallbackLabel = data.display_name?.split(",").slice(0, 2).join(", ").trim() || "your area";
  const address = data.address || {};

  return {
    status: "granted",
    deliveryLabel: buildDeliveryLabel(address, fallbackLabel),
    addressLine: buildAddressLine(address, data.display_name),
  };
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 300000,
    });
  });
}

export async function requestReadableLocation() {
  if (typeof window === "undefined" || !navigator.geolocation) {
    return {
      status: "unsupported",
      deliveryLabel: "Location unavailable",
      addressLine: "This browser does not support live location.",
    };
  }

  try {
    const position = await getCurrentPosition();
    const location = await reverseGeocode(
      position.coords.latitude,
      position.coords.longitude,
    );
    persistLocation(location);
    return location;
  } catch (error) {
    const code = error?.code;
    if (code === 1) {
      return {
        status: "blocked",
        deliveryLabel: "Location permission blocked",
        addressLine: "Allow location access to see a readable delivery address.",
      };
    }

    return {
      status: "error",
      deliveryLabel: "Current area",
      addressLine: "Location was found, but the readable address could not be loaded right now.",
    };
  }
}

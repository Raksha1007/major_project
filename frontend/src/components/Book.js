import React, { useState, useEffect, useRef, useCallback } from "react";

// --- Style Component ---
const StyleTag = () => (
  <style>{`
    .book_container {
      display: flex;
      flex-wrap: wrap;
      width: 100%;
      height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
    .book_content {
      width: 100%;
      max-width: 450px;
      padding: 24px;
      overflow-y: auto;
      height: 100vh;
      box-sizing: border-box;
      border-right: 1px solid #e0e0e0;
    }
    .map_outer_container {
      flex-grow: 1;
      height: 100vh;
    }
    .map_container {
      width: 100%;
      height: 100%;
      background-color: #f0f0f0; /* Fallback color to see container */
    }
    @media (max-width: 768px) {
      .book_content {
        max-width: 100%;
        height: 50vh;
        border-right: 0;
        border-bottom: 1px solid #e0e0e0;
      }
      .map_outer_container {
        height: 50vh;
      }
    }

    .search_section {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }
    .search_section span {
      font-size: 20px;
    }
    .search_section input {
      flex-grow: 1;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 8px;
    }
    .search_section button {
      padding: 10px 16px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .search_section button:hover {
      background-color: #0056b3;
    }

    .stations_list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .station_card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    .station_card h3 {
      margin-top: 0;
      margin-bottom: 8px;
    }
    .station_card p {
      margin: 4px 0;
      color: #555;
    }
    .station_status {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .station_status .available {
      color: #2f855a;
      background-color: #c6f6d5;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: bold;
    }
    .station_status .occupied {
      color: #c53030;
      background-color: #fed7d7;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: bold;
    }
    .station_status .busy_rate {
      font-size: 14px;
      color: #718096;
    }
    
    .station_actions {
      display: flex;
      gap: 8px;
    }
    .station_actions button {
      flex: 1;
      padding: 10px;
      border: 1px solid #007bff;
      background-color: #007bff;
      color: white;
      border-radius: 8px;
      cursor: pointer;
    }
    .station_actions button:disabled {
      background-color: #e0e0e0;
      border-color: #e0e0e0;
      cursor: not-allowed;
    }
    /* Style for the cancel button (second button) */
    .station_actions button.cancel-btn {
      background-color: white;
      color: #c53030;
      border-color: #c53030;
    }
    .timer_display {
      margin-top: 12px;
      color: #007bff;
      font-weight: bold;
    }
    .know_more {
      margin-top: 20px;
    }
    .know {
      color: #007bff;
      text-decoration: none;
    }
    .know:hover {
      text-decoration: underline;
    }
  `}</style>
);

// --- Google Maps Script Loader ---
const loadGoogleMapsScript = (apiKey, callback) => {
  if (!apiKey || apiKey.trim() === "") {
    console.error("❌ Google Maps API key is missing. Map will not load.");
    return;
  }

  // Prevent loading script multiple times
  if (document.getElementById("google-maps-script")) {
    console.log("Google Maps script already loaded.");
    if (callback) callback();
    return;
  }

  const script = document.createElement("script");
  script.id = "google-maps-script";
  // Load places and marker libraries
  script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,marker`;
  script.async = true;
  script.defer = true;
  
  // Setup global callback
  window.initMap = () => {
     console.log("✅ Google Maps script loaded successfully (via callback).");
     if (callback) callback();
  };
  // Also set the callback param in src just in case
  script.src += "&callback=initMap";

  script.onerror = () => {
    console.error("❌ Failed to load Google Maps script.");
  };

  document.body.appendChild(script);
};


function Book() {
  const [location, setLocation] = useState("");
  const [allStations, setAllStations] = useState([]);
  const [filteredStations, setFilteredStations] = useState([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [timers, setTimers] = useState({});
  const [mapCenter, setMapCenter] = useState({ lat: 12.9716, lng: 77.5946 }); // Bengaluru center
  const [userLocation, setUserLocation] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [travelInfo, setTravelInfo] = useState({});

  // --- Google Maps State ---
  const [map, setMap] = useState(null); // Holds the map instance
  const [markers, setMarkers] = useState([]); // Holds marker instances
  const [directionsRenderer, setDirectionsRenderer] = useState(null); // Holds directions renderer
  const [isMapApiLoaded, setIsMapApiLoaded] = useState(false);
  
  const mapRef = useRef(null); // Ref for the map container div
  const userMarkerRef = useRef(null); // Ref for the user's marker

  const GOOGLE_MAPS_API_KEY = "AIzaSyArKr6tMzb44sDxlZXzqG8M5l4mSCWHW8I";

  // 1. Load Google Maps API
  useEffect(() => {
    loadGoogleMapsScript(GOOGLE_MAPS_API_KEY, () => {
      setIsMapApiLoaded(true);
    });
  }, []);

  // 2. Initialize Map
  useEffect(() => {
    if (isMapApiLoaded && mapRef.current && !map && window.google) {
      const googleMap = new window.google.maps.Map(mapRef.current, {
        center: mapCenter,
        zoom: 12,
        mapId: "EV_CHARGING_MAP" // Required for Advanced Markers
      });
      setMap(googleMap);
      
      const renderer = new window.google.maps.DirectionsRenderer();
      renderer.setMap(googleMap);
      setDirectionsRenderer(renderer);
    }
  }, [isMapApiLoaded, mapRef, map, mapCenter]);

  // 3. Fetch station data on mount + set refresh interval
  useEffect(() => {
    const initialFetch = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5001/api/stations");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        const stationsWithClientState = data.map(station => ({
          ...station,
          reserved: false, 
        }));

        setAllStations(stationsWithClientState);
        setFilteredStations(stationsWithClientState);

      } catch (error) {
        console.error("Error on initial fetch:", error);
        setSearchMessage("Error: Could not load station data.");
      }
    };

    const refreshData = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5001/api/stations");
        if (!response.ok) throw new Error("Refresh failed");
        const data = await response.json();
        
        const newDataMap = new Map(data.map(s => [s.id, s]));

        const updateState = (prevStations) => {
          return prevStations.map(oldStation => {
            const newStationData = newDataMap.get(oldStation.id);
            if (newStationData) {
              return {
                ...oldStation,
                ...newStationData,
                reserved: oldStation.reserved,
              };
            }
            return oldStation;
          });
        };

        setAllStations(updateState);
        setFilteredStations(updateState);

      } catch (error) {
        console.warn("Error refreshing station data:", error);
      }
    };

    initialFetch();
    const intervalId = setInterval(refreshData, 10000);
    return () => clearInterval(intervalId);
  }, []);

  // 4. Detect user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        if (map) {
          map.setCenter(coords);
        } else {
          setMapCenter(coords); // Set center for when map initializes
        }
      });
    }
  }, [map]); // Re-run if map instance changes
  
  // 5. Update user marker on map
  useEffect(() => {
    if (map && userLocation && window.google?.maps?.marker) {
      if (userMarkerRef.current) {
        userMarkerRef.current.position = userLocation;
      } else {
        userMarkerRef.current = new window.google.maps.marker.AdvancedMarkerElement({
          position: userLocation,
          map: map,
        });
      }
    }
  }, [map, userLocation]);

  // 6. Update station markers on map
  useEffect(() => {
    if (map && window.google?.maps?.marker) {
      // Clear old markers
      markers.forEach(marker => marker.map = null); // Detach from map

      const { PinElement } = window.google.maps.marker;

      const newMarkers = filteredStations.map(station => {
        // --- LOGIC UPDATE: Calculate display status ---
        const displayStatus = station.reserved ? "Occupied" : station.status;

        // Create custom pins for status
        const pin = new PinElement({
          background: displayStatus === "Available" ? "#008000" : "#C53030", // Green/Red
          borderColor: "#333",
          glyphColor: "#333",
        });

        const marker = new window.google.maps.marker.AdvancedMarkerElement({
          position: { lat: station.lat, lng: station.lng },
          map: map,
          content: pin.element, // Use the pin element as the content
          title: station.name, // Used for hover/accessibility
        });
        
        marker.addListener('gmp_click', () => {
          setSelectedStation(station);
          if (directionsRenderer) {
            directionsRenderer.setDirections({routes: []});
          }
        });
        return marker;
      });
      setMarkers(newMarkers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, filteredStations, directionsRenderer]); 

  // 7. Request Directions
  useEffect(() => {
    if (map && selectedStation && userLocation && directionsRenderer && window.google) {
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: userLocation,
          destination: {
            lat: selectedStation.lat,
            lng: selectedStation.lng,
          },
          travelMode: "DRIVING",
        },
        (res, status) => {
          if (status === "OK") {
            directionsRenderer.setDirections(res);
          } else {
            console.error("Directions request failed due to " + status);
          }
        }
      );
    }
  }, [map, selectedStation, userLocation, directionsRenderer]);

  // 8. Function to fetch ETA + Distance
  const fetchTravelInfo = (station) => {
    if (userLocation && isMapApiLoaded && window.google?.maps) {
      const service = new window.google.maps.DistanceMatrixService();
      service.getDistanceMatrix(
        {
          origins: [userLocation],
          destinations: [{ lat: station.lat, lng: station.lng }],
          travelMode: "DRIVING",
        },
        (response, status) => {
          if (status === "OK" && response) {
            const result = response.rows[0].elements[0];
            const distance = result.distance.text;
            const duration = result.duration.text;
            setTravelInfo((prev) => ({
              ...prev,
              [station.id]: { distance, duration },
            }));
          }
        }
      );
    }
  };

  // 9. Auto-fetch travel info
  useEffect(() => {
    if (userLocation && filteredStations.length > 0 && isMapApiLoaded) {
      filteredStations.forEach((station) => {
        if (!travelInfo[station.id]) {
          fetchTravelInfo(station);
        }
      });
    }
  }, [userLocation, filteredStations, travelInfo, isMapApiLoaded]);

  // 10. Handle search
  const handleSearch = () => {
    const filtered = allStations.filter((s) =>
      s.address.toLowerCase().includes(location.toLowerCase()) || 
      s.name.toLowerCase().includes(location.toLowerCase())
    );
    if (filtered.length === 0) {
      setSearchMessage(`Search "${location}" not found`);
    } else {
      setSearchMessage("");
    }
    setFilteredStations(filtered.length ? filtered : allStations);
  };
  
  // 11. Handle reservation
  const updateStationReservation = (id, reserved) => {
    const update = (stations) => 
      stations.map((station) => {
        if (station.id === id) {
          // --- FIX: Optimistic UI ---
          // When cancelling (reserved=false), force status to "Available" locally
          // so the user sees immediate green feedback.
          const nextStatus = reserved ? station.status : "Available";
          return { ...station, reserved, status: nextStatus };
        }
        return station;
      });
    setAllStations(update);
    setFilteredStations(update);
  };

  const handleReserve = (id) => {
    updateStationReservation(id, true);
    setTimers((prev) => ({ ...prev, [id]: 900 }));
  };

  // --- NEW FUNCTION: Handle Navigate ---
  const handleNavigate = (station) => {
    // 1. Set selected station (this triggers the Directions useEffect)
    setSelectedStation(station);
    
    // 2. Center map on the station
    if (map) {
      map.panTo({ lat: station.lat, lng: station.lng });
      map.setZoom(14);
    }

    // 3. Scroll to map (helpful on mobile)
    if (mapRef.current) {
      mapRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 12. Handle cancel
  const handleCancel = useCallback((id) => {
    updateStationReservation(id, false);
    setTimers((prev) => {
      const newTimers = { ...prev };
      delete newTimers[id];
      return newTimers;
    });
  }, []);

  // 13. Timer countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const newTimers = { ...prev };
        Object.keys(newTimers).forEach((key) => {
          newTimers[key] -= 1;
          if (newTimers[key] <= 0) {
            handleCancel(parseInt(key));
          }
        });
        return newTimers;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [handleCancel]);

  
  // --- Render ---
  return (
    <>
      <StyleTag />
      <div className="book_container">
        <div className="book_content">
          <section>
            <h2>🔍 Find Nearby Charging Stations</h2>
            <div className="search_section">
              <span role="img" aria-label="marker">📍</span>
              <input
                type="text"
                placeholder="Enter location e.g., Jayanagar"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <button onClick={handleSearch}>
                <span role="img" aria-label="search">🔍</span>
                Search
              </button>
            </div>
          </section>

          {searchMessage && (
            <p className="search_message">{searchMessage}</p>
          )}

          <section className="stations_list">
            {filteredStations.map((station) => {
              // --- LOGIC UPDATE: Calculate display status ---
              const displayStatus = station.reserved ? "Occupied" : station.status;
              
              return (
                <div key={station.id} className="station_card">
                  <h3>{station.name}</h3>
                  <p>{station.address}</p>
                  <div className="station_status">
                    {/* Use the calculated displayStatus here */}
                    <span className={displayStatus === "Available" ? "available" : "occupied"}>
                      {displayStatus}
                    </span>
                    <span className="busy_rate">
                      Busy: {Math.round(station.busy * 100)}%
                    </span>
                  </div>
                  
                  {travelInfo[station.id] && (
                      <p style={{ marginTop: 6, fontSize: 13, color: "#007bff" }}>
                        ETA: {travelInfo[station.id].duration} • Distance:{" "}
                        {travelInfo[station.id].distance}
                      </p>
                  )}

                  <div className="station_actions">
                    {!station.reserved ? (
                      // --- STATE 1: Not Reserved (Show Reserve Button) ---
                      <button
                        onClick={() => handleReserve(station.id)}
                        disabled={station.status !== "Available"}
                      >
                        Reserve Slot
                      </button>
                    ) : (
                      // --- STATE 2: Reserved (Show Navigate + Cancel) ---
                      <>
                        <button
                          onClick={() => handleNavigate(station)}
                          style={{ backgroundColor: "#2f855a", borderColor: "#2f855a" }}
                        >
                          🧭 Navigate
                        </button>
                        <button 
                          className="cancel-btn"
                          onClick={() => handleCancel(station.id)}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>

                  {station.reserved && timers[station.id] !== undefined && (
                    <p className="timer_display">
                      Time left:{" "}
                      {Math.floor(timers[station.id] / 60)
                        .toString()
                        .padStart(2, "0")}
                      :{(timers[station.id] % 60).toString().padStart(2, "0")}
                    </p>
                  )}
                </div>
              );
            })}
          </section>
          <div className="know_more">
            <a href='/Stations' className="know">Know More</a>
          </div>
        </div>

        <div className="map_outer_container">
          <div ref={mapRef} className="map_container">
            {!isMapApiLoaded && (
                <p style={{padding: '20px', textAlign: 'center'}}>
                  {GOOGLE_MAPS_API_KEY === ""
                    ? "Map is disabled: Please add your Google Maps API key in the Book.js file to load the map."
                    : "Loading map..."}
                </p>
              )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Book;
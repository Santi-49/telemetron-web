import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { add } from 'date-fns';



/**
 * Fetches the current weather from the Open-Meteo API for a given latitude and longitude.
 * On success, it updates the component's state with the new weather data.
 *
 * @param {number} lat - The latitude for the weather forecast.
 * @param {number} lon - The longitude for the weather forecast.
 * @param {React.Dispatch<React.SetStateAction<object>>} setLiveData - The state setter function to update the live data state with weather information.
 */
export const getWeather = (lat, lon, setLiveData) => {
    // Validate inputs
    if (!lat || !lon || typeof lat !== 'number' || typeof lon !== 'number') {
        console.warn("Invalid coordinates for weather data:", { lat, lon });
        return;
    }
    
    axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)
        .then(response => {
            if (!response.data) {
                throw new Error("No data received from weather API");
            }
            const data = response.data.current_weather || {};
            console.log("Weather data received:", data);
            setLiveData(prevState => ({
                ...prevState,
                temperature: data.temperature ?? "--",
                windspeed: data.windspeed ?? "--",
                windDirection: data.winddirection ?? 0,
                weathercode: data.weathercode ?? 0,
                is_day: data.is_day ?? 1,
                lastUpdated: new Date().toISOString() // Add timestamp for last update
            }));
        })
        .catch(error => {
            console.error("Error fetching weather data:", error);
            // Don't update the UI on error to keep previous valid data
        });
}

/**
 * Updates the session state based on events received from a real-time data stream.
 * This function acts as a reducer for server-sent events, processing different
 * event types and updating the session, live data, or displaying messages accordingly.
 *
 * @param {string} event - The type of the event (e.g., 'new_lap', 'new_position', 'message').
 * @param {object} payload - The data payload associated with the event.
 * @param {React.Dispatch<React.SetStateAction<object>>} setSession - The state setter for the main session object.
 * @param {object} session - The current session object, used for context in some updates.
 * @param {(message: {type: string, text: string}) => void} addMessage - Function to display a flash message to the user.
 * @param {React.Dispatch<React.SetStateAction<object>>} setLiveData - The state setter for auxiliary live data (e.g., info messages, weather).
 */
export const updateSession = (event, payload, setSession, session, addMessage, setLiveData) => {
    if (event === "active_device") {
        setSession(prevSession => ({
            ...prevSession,
            activeDevice: {name: session.devices[payload.deviceId], id: payload.deviceId}
        }));
    } else if (event === "lap") {
        setSession(prevSession => ({
            ...prevSession,
            laps: {
                ...prevSession.laps,
                [payload.id]: {
                    ...prevSession.laps[payload.id],
                    ...payload
                }
            }
        }));
    } else if (event === "new_lap") {
        setSession(prevSession => {
            const updatedSession = {
                ...prevSession,
                laps: {
                    ...prevSession.laps,
                    [payload.id]: payload
                }
            };
            return updatedSession;
        });
    } else if (event === "new_position") {
        setSession(prevSession => {
            const isActiveDevice = prevSession.activeDevice && payload.position.device_id === prevSession.activeDevice.id;
            const updatedSession = {
                ...prevSession,
                laps: {
                    ...prevSession.laps,
                    [payload.lap_id]: {
                        ...prevSession.laps[payload.lap_id],
                        positions: [
                            ...(prevSession.laps[payload.lap_id]?.positions || []),
                            payload.position
                        ]
                    }
                }
            };
            if (isActiveDevice) {
                updatedSession.activePosition = payload.position;
                updatedSession.activeLapId = payload.lap_id;
            }
            return updatedSession;
        });
    } else if (event === "lap_count") {
        setSession(prevSession => ({
            ...prevSession,
            n_laps: payload
        }));
    } else if (event === "weather") {
        setSession(prevSession => ({
            ...prevSession,
            weather: payload
        }));
    } else if (event === "message") {
        addMessage(payload);
    } else if (event === "info") {
        setLiveData(prevLiveData => ({
            ...prevLiveData,
            info: payload
        }));
    } else if (event === "session_stop") {
        addMessage({
            type: "info",
            message: "Session has ended",
        });
    } else {
        console.warn("Unhandled event type:", event, "With payload:", payload);
    }
}


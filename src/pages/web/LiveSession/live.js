import React, { useEffect, useState } from 'react';
import axios from 'axios';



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

export const updateSession = (event, payload, setSession, session) => {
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
    } else if (event === "device_status") {
        setSession(prevSession => ({
            ...prevSession,
            devices: {
                ...prevSession.devices,
                [payload.deviceId]: payload.status
            }
        }));
    } else if (event === "session_end") {
        setSession(prevSession => ({
            ...prevSession,
            ended: true
        }));
    } else if (event === "session_start") {
        setSession(prevSession => ({
            ...prevSession,
            started: true
        }));
    } else {
        console.warn("Unhandled event type:", event, "With payload:", payload);
    }
}


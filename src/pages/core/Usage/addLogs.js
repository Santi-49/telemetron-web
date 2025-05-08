import { parseISO, startOfMinute, addMinutes, formatISO } from 'date-fns';

/**
 * Groups and counts events or unique users by a specified time interval.
 * @param {Array} data - Array of event objects with {action, userid, timestamp}.
 * @param {number} intervalMinutes - Time interval in minutes.
 * @param {string} startDate - Start date and time in ISO format.
 * @param {boolean} countUniqueUsers - Whether to count unique users per interval.
 * @returns {Array} - Array of objects with {x, y}.
 */
export function groupAndCountEvents(data, intervalMinutes, startDate, countUniqueUsers = false) {
    const start = parseISO(startDate);
    const groupedData = new Map();

    data.forEach(event => {
        const eventTime = parseISO(event.timestamp);
        const intervalStart = startOfMinute(addMinutes(start, Math.floor((eventTime - start) / (intervalMinutes * 60 * 1000)) * intervalMinutes));
        const intervalKey = formatISO(intervalStart);

        if (!groupedData.has(intervalKey)) {
            groupedData.set(intervalKey, new Set());
        }

        if (countUniqueUsers) {
            if (event.user_id) {
            groupedData.get(intervalKey).add(event.user_id);
            }
        } else {
            groupedData.get(intervalKey).add(event);
        }
    });

    return Array.from(groupedData.entries()).map(([timestamp, events]) => ({
        x: new Date(timestamp),
        y: events.size
    }));
}
import { parseISO, startOfMinute, addMinutes, formatISO } from 'date-fns';

/**
 * Groups and counts log events or unique users within specified time intervals.
 * This function is used to prepare data for time-series charts.
 *
 * @param {Array<object>} data - An array of log event objects. Each object must have a `timestamp` and a `user_id` property.
 * @param {number} intervalMinutes - The size of each time interval in minutes.
 * @param {string} startDate - The start date and time in ISO format, used as the anchor for creating intervals.
 * @param {boolean} [countUniqueUsers=false] - If true, the function counts the number of unique user IDs in each interval. If false, it counts the total number of events.
 * @returns {Array<{x: Date, y: number}>} An array of objects suitable for a chart's dataPoints, where `x` is the start time of the interval and `y` is the count.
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
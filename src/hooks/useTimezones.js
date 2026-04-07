import { useState, useEffect } from 'react';
import { DateTime } from 'luxon';

const STORAGE_KEY = 'chronoset_timezones';

export function useTimezones() {
  const localTz = DateTime.local().zoneName || 'UTC';
  const defaultZones = [...new Set([localTz, 'America/New_York', 'Europe/London', 'Asia/Tokyo'])];
  
  const [timezones, setTimezones] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch(e) {}
    return defaultZones;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timezones));
  }, [timezones]);

  const addTimezone = (tz) => {
    if (!timezones.includes(tz)) {
      setTimezones([...timezones, tz]);
    }
  };

  const removeTimezone = (tz) => {
    if (timezones.length <= 1) return;
    setTimezones(timezones.filter(t => t !== tz));
  };

  const reorderTimezone = (fromIndex, toIndex) => {
    const updated = [...timezones];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setTimezones(updated);
  };

  return { timezones, addTimezone, removeTimezone, reorderTimezone };
}

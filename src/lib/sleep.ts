// Interpret only unambiguous 12-hour and 24-hour clock values.
// A sleep window is not a measurement of time actually asleep.
export function clockMinutes(value: string): number | null {
    const m = /^\s*(\d{1,2}):(\d{2})\s*(am|pm)?\s*$/i.exec(value);
    if (!m) return null;
    const hour = Number(m[1]), minute = Number(m[2]), period = m[3]?.toLowerCase();
    if (minute > 59 || (period ? hour < 1 || hour > 12 : hour > 23)) return null;
    return (period ? hour % 12 + (period === 'pm' ? 12 : 0) : hour) * 60 + minute;
}
export function sleepWindow(start: string, end: string): number | null {
    const a = clockMinutes(start), b = clockMinutes(end);
    if (a === null || b === null || a === b) return null;
    return (b - a + 1440) % 1440;
}
export function averageSleepWindow(dreams: Array<{sleepStart:string; sleepEnd:string}>): string {
    const windows = dreams.map(d=>sleepWindow(d.sleepStart||'',d.sleepEnd||'')).filter((n):n is number=>n!==null);
    if (!windows.length) return '—';
    const avg=Math.round(windows.reduce((sum,n)=>sum+n,0)/windows.length);
    return Math.floor(avg/60)+'h '+String(avg%60).padStart(2,'0')+'m';
}

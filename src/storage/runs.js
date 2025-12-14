export function saveRun(run) {
    const key = "bt_runs";
    const all = JSON.parse(localStorage.getItem(key) || "[]");
    all.push({ ...run, savedAt: Date.now() });
    localStorage.setItem(key, JSON.stringify(all));
}

export function loadRuns() {
    return JSON.parse(localStorage.getItem("bt_runs") || "[]");
}

/* ================================================
   storage.js — localStorage wrapper for score data
   ================================================ */

const Storage = {
    VRT_KEY: 'reactiontime_vrt',
    ART_KEY: 'reactiontime_art',

    /* ---------- VRT ---------- */

    saveVRTScore(attempts, average) {
        const scores = this.getVRTScores();
        scores.push({
            attempts: [...attempts],
            average,
            timestamp: Date.now()
        });
        localStorage.setItem(this.VRT_KEY, JSON.stringify(scores));
    },

    getVRTScores() {
        try {
            const data = localStorage.getItem(this.VRT_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    getLatestVRTScore() {
        const scores = this.getVRTScores();
        return scores.length > 0 ? scores[scores.length - 1] : null;
    },

    /* ---------- ART ---------- */

    saveARTScore(leftEar, rightEar) {
        const scores = this.getARTScores();
        scores.push({
            leftEar: [...leftEar],
            rightEar: [...rightEar],
            timestamp: Date.now()
        });
        localStorage.setItem(this.ART_KEY, JSON.stringify(scores));
    },

    getARTScores() {
        try {
            const data = localStorage.getItem(this.ART_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    getLatestARTScore() {
        const scores = this.getARTScores();
        return scores.length > 0 ? scores[scores.length - 1] : null;
    },

    /* ---------- Profile ---------- */

    getProfile() {
        const vrt = this.getVRTScores();
        const art = this.getARTScores();

        let bestArt = null;
        if (art.length > 0) {
            const medians = art.map(session => {
                const allTimes = [...session.leftEar, ...session.rightEar]
                    .filter(t => t.reactionTime !== null)
                    .map(t => t.reactionTime);
                return allTimes.length > 0 ? median(allTimes) : Infinity;
            }).filter(m => m !== Infinity);
            bestArt = medians.length > 0 ? Math.min(...medians) : null;
        }

        return {
            vrtSessions: vrt.length,
            artSessions: art.length,
            bestVrt: vrt.length > 0 ? Math.min(...vrt.map(s => s.average)) : null,
            bestArt
        };
    },

    /* ---------- Clear ---------- */

    clearAllScores() {
        localStorage.removeItem(this.VRT_KEY);
        localStorage.removeItem(this.ART_KEY);
    }
};

/* ========== Utility Functions ========== */

function median(arr) {
    if (!arr || arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2;
}

function standardDeviation(arr) {
    const n = arr.length;
    if (n < 2) return 0;
    const mean = arr.reduce((a, b) => a + b, 0) / n;
    const squareDiffs = arr.map(v => Math.pow(v - mean, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / (n - 1);
    return Math.sqrt(avgSquareDiff);
}

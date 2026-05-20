/* ================================================================
   score.js — Score Page Rendering
   ================================================================ */

const Score = {

    render() {
        this.renderVRT();
        this.renderART();
    },

    /* ---------- VRT Scores ---------- */

    renderVRT() {
        const scores = Storage.getVRTScores();
        const details = document.getElementById('vrtScoreDetails');
        const noScores = document.getElementById('vrtNoScores');

        if (scores.length === 0) {
            details.style.display = 'none';
            noScores.style.display = 'block';
            return;
        }

        details.style.display = 'block';
        noScores.style.display = 'none';

        const latest = scores[scores.length - 1];

        // Latest average
        document.getElementById('vrtLatestScore').textContent = `${latest.average} ms`;

        const ratingEl = document.getElementById('vrtRating');
        ratingEl.textContent = VRT.getRatingLabel(latest.average);
        ratingEl.className = `score-rating ${VRT.getRatingClass(latest.average)}`;

        // Last 5 attempts from latest session
        const maxTime = Math.max(...latest.attempts, 500);
        const attemptsHtml = latest.attempts.map((t, i) => `
            <div class="score-attempt">
                <span class="attempt-label">#${i + 1}</span>
                <div class="attempt-bar" style="width: ${(t / maxTime) * 100}%"></div>
                <span class="attempt-value">${t} ms</span>
            </div>
        `).join('');
        document.getElementById('vrtScoreAttempts').innerHTML = attemptsHtml;

        // Session history (last 10 sessions)
        const historyHtml = scores.slice(-10).reverse().map((s, i) => `
            <div class="history-item ${i === 0 ? 'latest' : ''}">
                <span class="history-date">${this.formatDate(s.timestamp)}</span>
                <span class="history-score">${s.average} ms</span>
                <span class="history-rating ${VRT.getRatingClass(s.average)}">${VRT.getRatingLabel(s.average)}</span>
            </div>
        `).join('');
        document.getElementById('vrtScoreHistory').innerHTML = historyHtml;
    },

    /* ---------- ART Scores ---------- */

    renderART() {
        const scores = Storage.getARTScores();
        const details = document.getElementById('artScoreDetails');
        const noScores = document.getElementById('artNoScores');

        if (scores.length === 0) {
            details.style.display = 'none';
            noScores.style.display = 'block';
            return;
        }

        details.style.display = 'block';
        noScores.style.display = 'none';

        const latest = scores[scores.length - 1];

        const leftValid = latest.leftEar.filter(r => r.reactionTime !== null);
        const rightValid = latest.rightEar.filter(r => r.reactionTime !== null);
        const leftTimes = leftValid.map(r => r.reactionTime);
        const rightTimes = rightValid.map(r => r.reactionTime);
        const allTimes = [...leftTimes, ...rightTimes];

        const leftMedian = leftTimes.length > 0 ? Math.round(median(leftTimes)) : null;
        const rightMedian = rightTimes.length > 0 ? Math.round(median(rightTimes)) : null;
        const overallMedian = allTimes.length > 0 ? Math.round(median(allTimes)) : null;
        const sd = allTimes.length > 1 ? Math.round(standardDeviation(allTimes)) : 0;

        let consistencyLabel = 'Variable';
        if (sd < 30) consistencyLabel = 'Very Consistent';
        else if (sd < 60) consistencyLabel = 'Consistent';

        // Summary cards
        document.getElementById('artScoreSummary').innerHTML = `
            <div class="art-summary-grid">
                <div class="summary-card overall">
                    <div class="summary-value">${overallMedian !== null ? overallMedian + ' ms' : '--'}</div>
                    <div class="summary-label">Overall Median</div>
                    <div class="summary-rating ${ART.getARTRatingClass(overallMedian)}">${ART.getARTRating(overallMedian)}</div>
                </div>
                <div class="summary-card left">
                    <div class="summary-value">${leftMedian !== null ? leftMedian + ' ms' : '--'}</div>
                    <div class="summary-label">Left Ear</div>
                </div>
                <div class="summary-card right">
                    <div class="summary-value">${rightMedian !== null ? rightMedian + ' ms' : '--'}</div>
                    <div class="summary-label">Right Ear</div>
                </div>
                <div class="summary-card consistency">
                    <div class="summary-value">${sd} ms</div>
                    <div class="summary-label">${consistencyLabel}</div>
                </div>
            </div>
        `;

        // Frequency table
        const frequencies = [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000];
        let tableHtml = `
            <table class="art-results-table">
                <thead>
                    <tr>
                        <th>Frequency</th>
                        <th class="left-col">Left Ear</th>
                        <th class="right-col">Right Ear</th>
                    </tr>
                </thead>
                <tbody>`;

        for (let i = 0; i < frequencies.length; i++) {
            const leftResult = latest.leftEar[i];
            const rightResult = latest.rightEar[i];
            tableHtml += `
                    <tr>
                        <td>${ART.formatFreq(frequencies[i])}</td>
                        <td class="left-col">${leftResult && leftResult.reactionTime !== null ? leftResult.reactionTime + ' ms' : 'Miss'}</td>
                        <td class="right-col">${rightResult && rightResult.reactionTime !== null ? rightResult.reactionTime + ' ms' : 'Miss'}</td>
                    </tr>`;
        }

        tableHtml += `
                </tbody>
            </table>`;
        document.getElementById('artScoreTable').innerHTML = tableHtml;

        // Bar chart
        this.drawARTChart(latest);
    },

    drawARTChart(data) {
        const chartContainer = document.getElementById('artScoreChart');
        if (!chartContainer) return;

        const allRT = [
            ...data.leftEar.filter(r => r.reactionTime !== null).map(r => r.reactionTime),
            ...data.rightEar.filter(r => r.reactionTime !== null).map(r => r.reactionTime)
        ];
        const maxRT = allRT.length > 0 ? Math.max(...allRT, 200) : 400;

        const frequencies = [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000];

        let html = '<h3>Frequency vs Reaction Time</h3><div class="bar-chart score-chart">';

        for (let i = 0; i < frequencies.length; i++) {
            const leftRT = data.leftEar[i]?.reactionTime;
            const rightRT = data.rightEar[i]?.reactionTime;

            const leftHeight = (leftRT != null) ? (leftRT / maxRT) * 100 : 0;
            const rightHeight = (rightRT != null) ? (rightRT / maxRT) * 100 : 0;

            html += `
                <div class="bar-group">
                    <div class="bars">
                        <div class="bar left-bar" style="height: ${leftHeight}%">
                            <span class="bar-value">${leftRT || '—'}</span>
                        </div>
                        <div class="bar right-bar" style="height: ${rightHeight}%">
                            <span class="bar-value">${rightRT || '—'}</span>
                        </div>
                    </div>
                    <div class="bar-label">${ART.formatFreqShort(frequencies[i])}</div>
                </div>`;
        }

        html += '</div>';
        html += '<div class="chart-legend"><span class="legend-left">● Left Ear</span><span class="legend-right">● Right Ear</span></div>';

        chartContainer.innerHTML = html;
    },

    /* ---------- Helpers ---------- */

    formatDate(timestamp) {
        const d = new Date(timestamp);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

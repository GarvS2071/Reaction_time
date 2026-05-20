/* ================================================================
   art.js — Auditory Reaction Time Test Engine
   ================================================================ */

const ART = {
    state: 'setup',
    audioCtx: null,
    frequencies: [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000],
    currentEar: 'left',
    currentFreqIndex: 0,
    startTime: 0,
    timeoutId: null,
    missTimeoutId: null,
    leftEarResults: [],
    rightEarResults: [],
    isPlaying: false,
    toneEndTime: 0,

    init() {
        this.container = document.getElementById('art-container');
        if (!this.container) return;
        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('artTestSoundBtn').addEventListener('click', () => this.playTestSound());
        document.getElementById('artStartBtn').addEventListener('click', () => this.startTest());
        document.getElementById('artEarStartBtn').addEventListener('click', () => this.startEarTest());
        document.getElementById('artTooEarlyBtn').addEventListener('click', () => this.retryTrial());
        document.getElementById('artTrialContinueBtn').addEventListener('click', () => this.nextTrial());
        document.getElementById('artMissBtn').addEventListener('click', () => this.nextTrial());
        document.getElementById('artNextEarBtn').addEventListener('click', () => this.startNextEar());
        document.getElementById('artRestartBtn').addEventListener('click', () => this.reset());

        // Main click handler for listening state
        document.getElementById('art-listening').addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') return;
            this.handleClick();
        });
    },

    /* ---------- Audio ---------- */

    initAudio() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    },

    playTone(frequency, ear, duration = 300) {
        this.initAudio();

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const panner = this.audioCtx.createStereoPanner();

        osc.type = 'sine';
        osc.frequency.value = frequency;

        // Pan to specific ear
        if (ear === 'left') {
            panner.pan.value = -1;
        } else if (ear === 'right') {
            panner.pan.value = 1;
        } else {
            panner.pan.value = 0;
        }

        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.audioCtx.destination);

        // Smooth ramp to avoid audible clicks
        const now = this.audioCtx.currentTime;
        const dur = duration / 1000;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.015);
        gain.gain.setValueAtTime(0.3, now + dur - 0.015);
        gain.gain.linearRampToValueAtTime(0, now + dur);

        osc.start(now);
        osc.stop(now + dur);

        return osc;
    },

    playTestSound() {
        this.playTone(1000, 'both', 500);
    },

    /* ---------- State Management ---------- */

    setState(state) {
        this.state = state;
        document.querySelectorAll('#art-container .art-state').forEach(el => el.classList.remove('active'));
        const el = document.getElementById(`art-${state}`);
        if (el) el.classList.add('active');
    },

    /* ---------- Test Flow ---------- */

    startTest() {
        this.initAudio();
        this.currentEar = 'left';
        this.leftEarResults = [];
        this.rightEarResults = [];
        this.showEarSelect();
    },

    showEarSelect() {
        this.setState('earselect');
        document.getElementById('artEarTitle').textContent = `Testing ${this.capitalize(this.currentEar)} Ear`;
    },

    startEarTest() {
        this.currentFreqIndex = 0;
        this.startListening();
    },

    startListening() {
        this.setState('listening');
        this.isPlaying = false;

        // Update UI
        document.getElementById('artListeningText').textContent = 'Listen carefully...';
        document.getElementById('artFrequencyLabel').textContent = '';
        document.getElementById('artProgressText').textContent =
            `${this.currentFreqIndex} / ${this.frequencies.length}`;
        document.getElementById('artProgressBar').style.width =
            `${(this.currentFreqIndex / this.frequencies.length) * 100}%`;

        // Ear indicator
        const earLabel = document.getElementById('artCurrentEar');
        earLabel.textContent = `${this.capitalize(this.currentEar)} Ear`;
        document.getElementById('artEarIndicator').className =
            `art-ear-indicator ${this.currentEar}`;

        // Reset sound wave animation
        document.getElementById('artSoundWave').classList.remove('active');

        // Random delay 2–8 seconds before playing tone
        const delay = 2000 + Math.random() * 6000;
        this.timeoutId = setTimeout(() => this.playCurrentTone(), delay);
    },

    playCurrentTone() {
        if (this.state !== 'listening') return;

        const freq = this.frequencies[this.currentFreqIndex];
        this.playTone(freq, this.currentEar, 300);
        this.isPlaying = true;
        this.startTime = performance.now();

        // Activate sound wave animation
        document.getElementById('artSoundWave').classList.add('active');
        document.getElementById('artListeningText').textContent = 'Click now!';

        // Miss timeout — 2 seconds
        this.missTimeoutId = setTimeout(() => {
            if (this.isPlaying && this.state === 'listening') {
                this.handleMiss();
            }
        }, 2000);
    },

    handleClick() {
        if (this.state !== 'listening') return;

        clearTimeout(this.missTimeoutId);
        this.missTimeoutId = null;

        if (!this.isPlaying) {
            // Too early — sound hasn't played yet
            clearTimeout(this.timeoutId);
            this.timeoutId = null;
            this.setState('tooearly');
            return;
        }

        const reactionTime = Math.round(performance.now() - this.startTime);
        this.isPlaying = false;

        // Anticipatory filter: discard < 100ms
        if (reactionTime < 100) {
            this.setState('tooearly');
            return;
        }

        const freq = this.frequencies[this.currentFreqIndex];
        const result = { freq, reactionTime };

        if (this.currentEar === 'left') {
            this.leftEarResults.push(result);
        } else {
            this.rightEarResults.push(result);
        }

        this.showTrialResult(reactionTime, freq);
    },

    handleMiss() {
        this.isPlaying = false;
        const freq = this.frequencies[this.currentFreqIndex];
        const result = { freq, reactionTime: null };

        if (this.currentEar === 'left') {
            this.leftEarResults.push(result);
        } else {
            this.rightEarResults.push(result);
        }

        document.getElementById('artSoundWave').classList.remove('active');
        this.setState('miss');
    },

    showTrialResult(time, freq) {
        document.getElementById('artSoundWave').classList.remove('active');
        this.setState('trialresult');
        document.getElementById('artTrialTime').textContent = `${time} ms`;
        document.getElementById('artTrialFreq').textContent = `at ${this.formatFreq(freq)}`;
    },

    retryTrial() {
        this.startListening();
    },

    nextTrial() {
        this.currentFreqIndex++;
        if (this.currentFreqIndex >= this.frequencies.length) {
            this.showEarComplete();
        } else {
            this.startListening();
        }
    },

    showEarComplete() {
        this.setState('earcomplete');
        const earName = this.capitalize(this.currentEar);
        document.getElementById('artEarCompleteTitle').textContent = `${earName} Ear Complete!`;

        const results = this.currentEar === 'left' ? this.leftEarResults : this.rightEarResults;
        const validTimes = results.filter(r => r.reactionTime !== null).map(r => r.reactionTime);
        const avg = validTimes.length > 0
            ? Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length) : 0;
        const med = validTimes.length > 0 ? Math.round(median(validTimes)) : 0;
        const fastest = validTimes.length > 0 ? Math.min(...validTimes) : '--';
        const slowest = validTimes.length > 0 ? Math.max(...validTimes) : '--';
        const misses = results.filter(r => r.reactionTime === null).length;

        document.getElementById('artEarSummary').innerHTML = `
            <div class="ear-stat"><span>Median RT</span><strong>${med} ms</strong></div>
            <div class="ear-stat"><span>Average RT</span><strong>${avg} ms</strong></div>
            <div class="ear-stat"><span>Fastest</span><strong>${fastest} ms</strong></div>
            <div class="ear-stat"><span>Slowest</span><strong>${slowest} ms</strong></div>
            <div class="ear-stat"><span>Misses</span><strong>${misses}</strong></div>
        `;

        const nextBtn = document.getElementById('artNextEarBtn');
        if (this.currentEar === 'left') {
            nextBtn.textContent = 'Test Right Ear →';
        } else {
            nextBtn.textContent = 'See Final Results';
        }
    },

    startNextEar() {
        if (this.currentEar === 'left') {
            this.currentEar = 'right';
            this.currentFreqIndex = 0;
            this.showEarSelect();
        } else {
            this.showFinalResults();
        }
    },

    /* ---------- Final Results ---------- */

    showFinalResults() {
        this.setState('final');

        const leftValid = this.leftEarResults.filter(r => r.reactionTime !== null);
        const rightValid = this.rightEarResults.filter(r => r.reactionTime !== null);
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

        let html = `
            <div class="art-final-overview">
                <div class="art-final-stat overall">
                    <div class="stat-value">${overallMedian !== null ? overallMedian + ' ms' : '--'}</div>
                    <div class="stat-label">Overall Median</div>
                    <div class="stat-rating ${this.getARTRatingClass(overallMedian)}">${this.getARTRating(overallMedian)}</div>
                </div>
                <div class="art-final-stat left-ear">
                    <div class="stat-value">${leftMedian !== null ? leftMedian + ' ms' : '--'}</div>
                    <div class="stat-label">Left Ear Median</div>
                </div>
                <div class="art-final-stat right-ear">
                    <div class="stat-value">${rightMedian !== null ? rightMedian + ' ms' : '--'}</div>
                    <div class="stat-label">Right Ear Median</div>
                </div>
                <div class="art-final-stat consistency">
                    <div class="stat-value">${sd} ms</div>
                    <div class="stat-label">Consistency (SD)</div>
                    <div class="stat-rating">${consistencyLabel}</div>
                </div>
            </div>

            <div class="art-final-table">
                <h3>Detailed Results</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Frequency</th>
                            <th class="left-col">Left Ear</th>
                            <th class="right-col">Right Ear</th>
                        </tr>
                    </thead>
                    <tbody>`;

        for (let i = 0; i < this.frequencies.length; i++) {
            const freq = this.frequencies[i];
            const leftResult = this.leftEarResults[i];
            const rightResult = this.rightEarResults[i];
            html += `
                        <tr>
                            <td>${this.formatFreq(freq)}</td>
                            <td class="left-col">${leftResult && leftResult.reactionTime !== null ? leftResult.reactionTime + ' ms' : 'Miss'}</td>
                            <td class="right-col">${rightResult && rightResult.reactionTime !== null ? rightResult.reactionTime + ' ms' : 'Miss'}</td>
                        </tr>`;
        }

        html += `
                    </tbody>
                </table>
            </div>

            <div class="art-final-chart">
                <h3>Frequency vs Reaction Time</h3>
                <div class="chart-container" id="artFinalChart"></div>
            </div>`;

        document.getElementById('artFinalResults').innerHTML = html;

        // Draw bar chart
        this.drawChart();

        // Save score
        Storage.saveARTScore(this.leftEarResults, this.rightEarResults);
    },

    drawChart() {
        const chartContainer = document.getElementById('artFinalChart');
        if (!chartContainer) return;

        const allRT = [
            ...this.leftEarResults.filter(r => r.reactionTime !== null).map(r => r.reactionTime),
            ...this.rightEarResults.filter(r => r.reactionTime !== null).map(r => r.reactionTime)
        ];
        const maxRT = allRT.length > 0 ? Math.max(...allRT, 200) : 400;

        let chartHtml = '<div class="bar-chart">';

        for (let i = 0; i < this.frequencies.length; i++) {
            const freq = this.frequencies[i];
            const leftRT = this.leftEarResults[i]?.reactionTime;
            const rightRT = this.rightEarResults[i]?.reactionTime;

            const leftHeight = (leftRT != null) ? (leftRT / maxRT) * 100 : 0;
            const rightHeight = (rightRT != null) ? (rightRT / maxRT) * 100 : 0;

            chartHtml += `
                <div class="bar-group">
                    <div class="bars">
                        <div class="bar left-bar" style="height: ${leftHeight}%" title="Left: ${leftRT || 'Miss'} ms">
                            <span class="bar-value">${leftRT || '—'}</span>
                        </div>
                        <div class="bar right-bar" style="height: ${rightHeight}%" title="Right: ${rightRT || 'Miss'} ms">
                            <span class="bar-value">${rightRT || '—'}</span>
                        </div>
                    </div>
                    <div class="bar-label">${this.formatFreqShort(freq)}</div>
                </div>`;
        }

        chartHtml += '</div>';
        chartHtml += '<div class="chart-legend"><span class="legend-left">● Left Ear</span><span class="legend-right">● Right Ear</span></div>';

        chartContainer.innerHTML = chartHtml;
    },

    /* ---------- Helpers ---------- */

    getARTRating(ms) {
        if (ms === null) return '';
        if (ms < 150) return 'Excellent';
        if (ms < 180) return 'Good';
        if (ms < 220) return 'Average';
        if (ms < 300) return 'Below Average';
        return 'Poor';
    },

    getARTRatingClass(ms) {
        if (ms === null) return '';
        if (ms < 150) return 'rating-excellent';
        if (ms < 180) return 'rating-good';
        if (ms < 220) return 'rating-average';
        if (ms < 300) return 'rating-below';
        return 'rating-poor';
    },

    formatFreq(hz) {
        return hz >= 1000 ? `${hz / 1000} kHz` : `${hz} Hz`;
    },

    formatFreqShort(hz) {
        return hz >= 1000 ? `${hz / 1000}k` : `${hz}`;
    },

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    reset() {
        this.currentEar = 'left';
        this.currentFreqIndex = 0;
        this.leftEarResults = [];
        this.rightEarResults = [];
        this.isPlaying = false;

        clearTimeout(this.timeoutId);
        clearTimeout(this.missTimeoutId);
        this.timeoutId = null;
        this.missTimeoutId = null;

        document.getElementById('artSoundWave').classList.remove('active');
        this.setState('setup');
    }
};

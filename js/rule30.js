/**
 * Rule 30 Cellular Automaton Simulator
 * Core Logic Implementation
 * Authors: Sandy H. S. Herho and Gandhi Napitupulu
 * MIT License
 */

class Rule30 {
    constructor(width = 151, height = 100) {
        this.width = width;
        this.height = height;
        this.grid = [];
        this.generation = 0;
        this.isRunning = false;
        this.animationId = null;
        this.speed = 50; // generations per second
        this.lastTime = 0;
        this.cellSize = 6;
        this.showGrid = true;
        this.showGenNumber = false;
        this.heatMap = false;
        this.pattern = 'single';
        
        // Canvas setup
        this.canvas = document.getElementById('mainCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // History for analysis
        this.densityHistory = [];
        this.maxHistoryLength = 100;
        
        // Initialize
        this.initialize();
        this.setupEventListeners();
    }
    
    initialize() {
        // Clear grid
        this.grid = [];
        this.generation = 0;
        this.densityHistory = [];
        
        // Create first row based on pattern
        const firstRow = new Array(this.width).fill(0);
        
        switch(this.pattern) {
            case 'single':
                firstRow[Math.floor(this.width / 2)] = 1;
                break;
            case 'random':
                for (let i = 0; i < this.width; i++) {
                    firstRow[i] = Math.random() < 0.1 ? 1 : 0;
                }
                break;
            case 'random50':
                for (let i = 0; i < this.width; i++) {
                    firstRow[i] = Math.random() < 0.5 ? 1 : 0;
                }
                break;
            case 'alternating':
                for (let i = 0; i < this.width; i++) {
                    firstRow[i] = i % 2;
                }
                break;
            case 'block':
                const blockSize = 5;
                const start = Math.floor((this.width - blockSize) / 2);
                for (let i = start; i < start + blockSize; i++) {
                    firstRow[i] = 1;
                }
                break;
            case 'glider':
                const gliderStart = Math.floor(this.width / 2) - 2;
                firstRow[gliderStart] = 1;
                firstRow[gliderStart + 2] = 1;
                firstRow[gliderStart + 3] = 1;
                firstRow[gliderStart + 4] = 1;
                break;
            case 'custom':
                // Start with empty for custom drawing
                break;
        }
        
        this.grid.push(firstRow);
        this.updateCanvas();
        this.updateStats();
    }
    
    applyRule30(left, center, right) {
        // Rule 30: 00011110 in binary
        const pattern = (left << 2) | (center << 1) | right;
        const rule = 0b00011110; // 30 in binary
        return (rule >> pattern) & 1;
    }
    
    generateNextGeneration() {
        if (this.grid.length >= this.height) {
            this.stop();
            return false;
        }
        
        const lastRow = this.grid[this.grid.length - 1];
        const newRow = new Array(this.width).fill(0);
        
        for (let i = 0; i < this.width; i++) {
            const left = lastRow[(i - 1 + this.width) % this.width];
            const center = lastRow[i];
            const right = lastRow[(i + 1) % this.width];
            
            newRow[i] = this.applyRule30(left, center, right);
        }
        
        this.grid.push(newRow);
        this.generation++;
        
        // Update density history
        const density = this.calculateDensity(newRow);
        this.densityHistory.push(density);
        if (this.densityHistory.length > this.maxHistoryLength) {
            this.densityHistory.shift();
        }
        
        return true;
    }
    
    updateCanvas() {
        // Resize canvas based on cell size
        this.canvas.width = this.width * this.cellSize;
        this.canvas.height = this.height * this.cellSize;
        
        // Clear canvas
        this.ctx.fillStyle = '#1e293b';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw cells
        for (let y = 0; y < this.grid.length; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x] === 1) {
                    if (this.heatMap) {
                        // Heat map coloring based on local density
                        const localDensity = this.getLocalDensity(x, y);
                        const hue = 240 - (localDensity * 60); // Blue to red
                        this.ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
                    } else {
                        this.ctx.fillStyle = '#f1f5f9';
                    }
                    this.ctx.fillRect(
                        x * this.cellSize,
                        y * this.cellSize,
                        this.cellSize - (this.showGrid ? 1 : 0),
                        this.cellSize - (this.showGrid ? 1 : 0)
                    );
                }
            }
        }
        
        // Draw grid lines if enabled
        if (this.showGrid && this.cellSize > 4) {
            this.ctx.strokeStyle = '#334155';
            this.ctx.lineWidth = 0.5;
            
            for (let x = 0; x <= this.width; x++) {
                this.ctx.beginPath();
                this.ctx.moveTo(x * this.cellSize, 0);
                this.ctx.lineTo(x * this.cellSize, this.grid.length * this.cellSize);
                this.ctx.stroke();
            }
            
            for (let y = 0; y <= this.grid.length; y++) {
                this.ctx.beginPath();
                this.ctx.moveTo(0, y * this.cellSize);
                this.ctx.lineTo(this.width * this.cellSize, y * this.cellSize);
                this.ctx.stroke();
            }
        }
        
        // Update generation overlay
        if (this.showGenNumber) {
            document.getElementById('generationOverlay').style.display = 'block';
            document.getElementById('genNumber').textContent = this.generation;
        } else {
            document.getElementById('generationOverlay').style.display = 'none';
        }
    }
    
    getLocalDensity(x, y, radius = 2) {
        let count = 0;
        let total = 0;
        
        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                const ny = y + dy;
                const nx = (x + dx + this.width) % this.width;
                
                if (ny >= 0 && ny < this.grid.length) {
                    total++;
                    if (this.grid[ny][nx] === 1) {
                        count++;
                    }
                }
            }
        }
        
        return total > 0 ? count / total : 0;
    }
    
    calculateDensity(row) {
        const blackCells = row.reduce((sum, cell) => sum + cell, 0);
        return blackCells / row.length;
    }
    
    calculateEntropy(row) {
        const density = this.calculateDensity(row);
        if (density === 0 || density === 1) return 0;
        
        const p1 = density;
        const p0 = 1 - density;
        
        return -(p1 * Math.log2(p1) + p0 * Math.log2(p0));
    }
    
    updateStats() {
        // Calculate statistics
        let totalBlack = 0;
        let totalCells = 0;
        
        for (const row of this.grid) {
            totalBlack += row.reduce((sum, cell) => sum + cell, 0);
            totalCells += row.length;
        }
        
        const density = totalCells > 0 ? (totalBlack / totalCells * 100).toFixed(1) : 0;
        
        // Update UI
        document.getElementById('currentGen').textContent = this.generation;
        document.getElementById('blackCellCount').textContent = totalBlack;
        document.getElementById('density').textContent = density + '%';
        document.getElementById('currentPattern').textContent = 
            this.pattern.charAt(0).toUpperCase() + this.pattern.slice(1);
        
        // Update analysis if visible
        if (document.getElementById('analysisTab').classList.contains('active')) {
            this.updateAnalysis();
        }
    }
    
    updateAnalysis() {
        if (this.grid.length === 0) return;
        
        const lastRow = this.grid[this.grid.length - 1];
        
        // Calculate entropy
        const entropy = this.calculateEntropy(lastRow);
        document.getElementById('entropy').textContent = entropy.toFixed(3);
        
        // Calculate edge chaos (left 25% of cells)
        const leftQuarter = Math.floor(this.width * 0.25);
        let leftChaos = 0;
        for (let i = 0; i < leftQuarter; i++) {
            if (lastRow[i] === 1) leftChaos++;
        }
        const leftChaosPercent = (leftChaos / leftQuarter * 100).toFixed(1);
        document.getElementById('leftChaos').textContent = leftChaosPercent + '%';
        
        // Calculate right edge order
        const rightQuarter = Math.floor(this.width * 0.25);
        let rightPatterns = 0;
        for (let i = this.width - rightQuarter; i < this.width; i++) {
            if (this.grid.length > 1) {
                const prevRow = this.grid[this.grid.length - 2];
                if (lastRow[i] === prevRow[i]) rightPatterns++;
            }
        }
        const rightOrderPercent = (rightPatterns / rightQuarter * 100).toFixed(1);
        document.getElementById('rightOrder').textContent = rightOrderPercent + '%';
        
        // Calculate center density
        const centerStart = Math.floor(this.width * 0.25);
        const centerEnd = Math.floor(this.width * 0.75);
        let centerBlack = 0;
        for (let i = centerStart; i < centerEnd; i++) {
            if (lastRow[i] === 1) centerBlack++;
        }
        const centerDensityPercent = (centerBlack / (centerEnd - centerStart) * 100).toFixed(1);
        document.getElementById('centerDensity').textContent = centerDensityPercent + '%';
        
        // Update density chart
        this.drawDensityChart();
    }
    
    drawDensityChart() {
        const canvas = document.getElementById('densityChart');
        const ctx = canvas.getContext('2d');
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (this.densityHistory.length < 2) return;
        
        // Draw axes
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(20, 10);
        ctx.lineTo(20, 80);
        ctx.lineTo(240, 80);
        ctx.stroke();
        
        // Draw density line
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const xStep = 220 / (this.densityHistory.length - 1);
        
        for (let i = 0; i < this.densityHistory.length; i++) {
            const x = 20 + i * xStep;
            const y = 80 - (this.densityHistory[i] * 60);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px sans-serif';
        ctx.fillText('0%', 2, 85);
        ctx.fillText('50%', 2, 50);
        ctx.fillText('100%', 2, 15);
        ctx.fillText('Generation', 100, 95);
    }
    
    run() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    step() {
        if (this.generateNextGeneration()) {
            this.updateCanvas();
            this.updateStats();
        }
    }
    
    reset() {
        this.stop();
        this.initialize();
    }
    
    animate() {
        if (!this.isRunning) return;
        
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        const interval = 1000 / this.speed;
        
        if (deltaTime >= interval) {
            if (this.generateNextGeneration()) {
                this.updateCanvas();
                this.updateStats();
                this.lastTime = currentTime - (deltaTime % interval);
            } else {
                this.stop();
                return;
            }
        }
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    setupEventListeners() {
        // Canvas click handler for custom patterns
        this.canvas.addEventListener('click', (e) => {
            if (this.pattern !== 'custom') return;
            
            const rect = this.canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) / this.cellSize);
            const y = Math.floor((e.clientY - rect.top) / this.cellSize);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.grid.length) {
                this.grid[y][x] = 1 - this.grid[y][x];
                this.updateCanvas();
                this.updateStats();
            }
        });
        
        // Canvas drag handler
        let isDrawing = false;
        let lastCell = null;
        
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.pattern !== 'custom' || e.shiftKey) {
                isDrawing = true;
                lastCell = null;
            }
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (!isDrawing || this.pattern !== 'custom') return;
            
            const rect = this.canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) / this.cellSize);
            const y = Math.floor((e.clientY - rect.top) / this.cellSize);
            
            const currentCell = `${x},${y}`;
            
            if (currentCell !== lastCell && 
                x >= 0 && x < this.width && 
                y >= 0 && y < this.grid.length) {
                
                this.grid[y][x] = 1;
                this.updateCanvas();
                this.updateStats();
                lastCell = currentCell;
            }
        });
        
        document.addEventListener('mouseup', () => {
            isDrawing = false;
        });
    }
    
    exportImage() {
        const link = document.createElement('a');
        link.download = `rule30_gen${this.generation}.png`;
        link.href = this.canvas.toDataURL();
        link.click();
    }
    
    exportData() {
        const data = {
            rule: 30,
            width: this.width,
            height: this.height,
            generation: this.generation,
            pattern: this.pattern,
            grid: this.grid,
            densityHistory: this.densityHistory,
            timestamp: new Date().toISOString()
        };
        
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.download = `rule30_data_gen${this.generation}.json`;
        link.href = url;
        link.click();
        
        URL.revokeObjectURL(url);
    }
    
    setGridSize(width, height) {
        this.width = width;
        this.height = height;
        this.reset();
    }
    
    setPattern(pattern) {
        this.pattern = pattern;
        this.reset();
    }
    
    setCellSize(size) {
        this.cellSize = size;
        this.updateCanvas();
    }
    
    setSpeed(speed) {
        this.speed = speed;
    }
}

// Initialize simulator on page load
let simulator;

document.addEventListener('DOMContentLoaded', () => {
    simulator = new Rule30();
    
    // Show tutorial on first visit
    const hasVisited = localStorage.getItem('rule30_visited');
    if (!hasVisited) {
        document.getElementById('tutorialModal').style.display = 'block';
    }
});

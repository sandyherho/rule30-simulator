/**
 * Rule 30 Simulator - Advanced Analysis Module
 * Authors: Sandy H. S. Herho and Gandhi Napitupulu
 * MIT License
 */

class Rule30Analysis {
    constructor(simulator) {
        this.simulator = simulator;
        this.patterns = new Map();
        this.correlations = [];
    }
    
    findRepeatingPatterns(minLength = 3, maxLength = 10) {
        this.patterns.clear();
        
        if (this.simulator.grid.length < 2) return;
        
        const lastRow = this.simulator.grid[this.simulator.grid.length - 1];
        
        for (let length = minLength; length <= maxLength; length++) {
            for (let i = 0; i <= lastRow.length - length; i++) {
                const pattern = lastRow.slice(i, i + length).join('');
                
                if (this.patterns.has(pattern)) {
                    this.patterns.get(pattern).count++;
                    this.patterns.get(pattern).positions.push(i);
                } else {
                    this.patterns.set(pattern, {
                        count: 1,
                        positions: [i],
                        length: length
                    });
                }
            }
        }
        
        // Filter out single occurrences
        for (const [key, value] of this.patterns.entries()) {
            if (value.count === 1) {
                this.patterns.delete(key);
            }
        }
        
        return this.patterns;
    }
    
    calculateSpatialCorrelation(row, distance = 1) {
        if (!row || row.length < distance + 1) return 0;
        
        let matches = 0;
        let total = 0;
        
        for (let i = 0; i < row.length - distance; i++) {
            if (row[i] === row[i + distance]) matches++;
            total++;
        }
        
        return total > 0 ? matches / total : 0;
    }
    
    calculateTemporalCorrelation(generation, distance = 1) {
        if (generation < distance || generation >= this.simulator.grid.length) return 0;
        
        const currentRow = this.simulator.grid[generation];
        const previousRow = this.simulator.grid[generation - distance];
        
        let matches = 0;
        let total = 0;
        
        for (let i = 0; i < currentRow.length; i++) {
            if (currentRow[i] === previousRow[i]) matches++;
            total++;
        }
        
        return total > 0 ? matches / total : 0;
    }
    
    calculateLyapunovExponent(iterations = 10) {
        // Simplified Lyapunov exponent calculation
        // Measures sensitivity to initial conditions
        
        if (this.simulator.grid.length < 2) return 0;
        
        let sum = 0;
        let count = 0;
        
        for (let i = 1; i < Math.min(iterations, this.simulator.grid.length); i++) {
            const row = this.simulator.grid[i];
            const prevRow = this.simulator.grid[i - 1];
            
            for (let j = 1; j < row.length - 1; j++) {
                const localPattern = (prevRow[j-1] << 2) | (prevRow[j] << 1) | prevRow[j+1];
                const derivative = this.getRule30Derivative(localPattern);
                
                if (derivative !== 0) {
                    sum += Math.log(Math.abs(derivative));
                    count++;
                }
            }
        }
        
        return count > 0 ? sum / count : 0;
    }
    
    getRule30Derivative(pattern) {
        // Derivative of Rule 30 at each pattern
        // Measures how output changes with input
        const derivatives = [0, 1, 1, 0, 1, 0, 0, 1];
        return derivatives[pattern] ? 1 : -1;
    }
    
    analyzeFractalDimension() {
        // Box-counting dimension estimation
        if (this.simulator.grid.length < 16) return 0;
        
        const boxSizes = [1, 2, 4, 8, 16];
        const counts = [];
        
        for (const size of boxSizes) {
            let boxCount = 0;
            
            for (let y = 0; y < this.simulator.grid.length; y += size) {
                for (let x = 0; x < this.simulator.width; x += size) {
                    // Check if box contains any active cells
                    let hasActive = false;
                    
                    for (let dy = 0; dy < size && y + dy < this.simulator.grid.length; dy++) {
                        for (let dx = 0; dx < size && x + dx < this.simulator.width; dx++) {
                            if (this.simulator.grid[y + dy][x + dx] === 1) {
                                hasActive = true;
                                break;
                            }
                        }
                        if (hasActive) break;
                    }
                    
                    if (hasActive) boxCount++;
                }
            }
            
            counts.push(boxCount);
        }
        
        // Calculate dimension using linear regression
        const logSizes = boxSizes.map(s => Math.log(s));
        const logCounts = counts.map(c => Math.log(c + 1));
        
        const n = logSizes.length;
        const sumX = logSizes.reduce((a, b) => a + b, 0);
        const sumY = logCounts.reduce((a, b) => a + b, 0);
        const sumXY = logSizes.reduce((sum, x, i) => sum + x * logCounts[i], 0);
        const sumXX = logSizes.reduce((sum, x) => sum + x * x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        
        return -slope;
    }
    
    generateReport() {
        const patterns = this.findRepeatingPatterns();
        const lastRow = this.simulator.grid[this.simulator.grid.length - 1];
        
        const report = {
            generation: this.simulator.generation,
            dimensions: {
                width: this.simulator.width,
                height: this.simulator.grid.length
            },
            statistics: {
                density: this.simulator.calculateDensity(lastRow),
                entropy: this.simulator.calculateEntropy(lastRow),
                spatialCorrelation: this.calculateSpatialCorrelation(lastRow, 1),
                temporalCorrelation: this.calculateTemporalCorrelation(this.simulator.generation, 1),
                lyapunovExponent: this.calculateLyapunovExponent(),
                fractalDimension: this.analyzeFractalDimension()
            },
            patterns: {
                count: patterns.size,
                mostFrequent: Array.from(patterns.entries())
                    .sort((a, b) => b[1].count - a[1].count)
                    .slice(0, 5)
                    .map(([pattern, data]) => ({
                        pattern: pattern,
                        count: data.count,
                        length: data.length
                    }))
            }
        };
        
        return report;
    }
}

// Extend simulator with analysis capabilities
if (typeof simulator !== 'undefined') {
    simulator.analysis = new Rule30Analysis(simulator);
}

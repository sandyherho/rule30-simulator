/**
 * Rule 30 Simulator - UI Controller
 * Authors: Sandy H. S. Herho and Gandhi Napitupulu
 * MIT License
 */

document.addEventListener('DOMContentLoaded', () => {
    // Control buttons
    document.getElementById('runBtn').addEventListener('click', () => {
        simulator.run();
        document.getElementById('runBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
    });
    
    document.getElementById('pauseBtn').addEventListener('click', () => {
        simulator.stop();
        document.getElementById('runBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    });
    
    document.getElementById('stepBtn').addEventListener('click', () => {
        simulator.step();
    });
    
    document.getElementById('resetBtn').addEventListener('click', () => {
        simulator.reset();
        document.getElementById('runBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    });
    
    // Speed control
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    speedSlider.addEventListener('input', (e) => {
        const speed = parseInt(e.target.value);
        speedValue.textContent = speed;
        simulator.setSpeed(speed);
    });
    
    // Grid size
    document.getElementById('applyGridSize').addEventListener('click', () => {
        const width = parseInt(document.getElementById('gridWidth').value);
        const height = parseInt(document.getElementById('gridHeight').value);
        
        if (width >= 50 && width <= 300 && height >= 50 && height <= 300) {
            simulator.setGridSize(width, height);
        }
    });
    
    // Pattern selection
    document.getElementById('applyPattern').addEventListener('click', () => {
        const pattern = document.getElementById('patternSelect').value;
        simulator.setPattern(pattern);
        
        if (pattern === 'custom') {
            alert('Click on cells to toggle them. Hold Shift to draw continuously.');
        }
    });
    
    // Visualization options
    document.getElementById('showGrid').addEventListener('change', (e) => {
        simulator.showGrid = e.target.checked;
        simulator.updateCanvas();
    });
    
    document.getElementById('showGenNumber').addEventListener('change', (e) => {
        simulator.showGenNumber = e.target.checked;
        simulator.updateCanvas();
    });
    
    document.getElementById('heatMap').addEventListener('change', (e) => {
        simulator.heatMap = e.target.checked;
        simulator.updateCanvas();
    });
    
    // Cell size
    const cellSizeSlider = document.getElementById('cellSizeSlider');
    const cellSizeValue = document.getElementById('cellSizeValue');
    
    cellSizeSlider.addEventListener('input', (e) => {
        const size = parseInt(e.target.value);
        cellSizeValue.textContent = size;
        simulator.setCellSize(size);
    });
    
    // Export buttons
    document.getElementById('exportImage').addEventListener('click', () => {
        simulator.exportImage();
    });
    
    document.getElementById('exportData').addEventListener('click', () => {
        simulator.exportData();
    });
    
    // Tab switching
    const tabs = document.querySelectorAll('.tab');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update visible pane
            tabPanes.forEach(pane => {
                if (pane.id === targetTab + 'Tab') {
                    pane.classList.add('active');
                    
                    // Update analysis if analysis tab is shown
                    if (targetTab === 'analysis' && simulator) {
                        simulator.updateAnalysis();
                    }
                } else {
                    pane.classList.remove('active');
                }
            });
        });
    });
    
    // Tutorial modal
    const modal = document.getElementById('tutorialModal');
    const closeBtn = modal.querySelector('.close');
    const startBtn = document.getElementById('startTutorial');
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        localStorage.setItem('rule30_visited', 'true');
    });
    
    startBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        localStorage.setItem('rule30_visited', 'true');
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            localStorage.setItem('rule30_visited', 'true');
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.key) {
            case ' ':
                e.preventDefault();
                if (simulator.isRunning) {
                    document.getElementById('pauseBtn').click();
                } else {
                    document.getElementById('runBtn').click();
                }
                break;
            case 'r':
                document.getElementById('resetBtn').click();
                break;
            case 's':
                document.getElementById('stepBtn').click();
                break;
            case 'e':
                document.getElementById('exportImage').click();
                break;
            case 'h':
                modal.style.display = 'block';
                break;
        }
    });
});

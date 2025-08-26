// Supply Chain Optimizer Live Demo - JavaScript Application

// Application data from the provided JSON with additional realistic data
const appData = {
  "products": [
    {
      "id": "ELEC_001",
      "name": "Wireless Headphones",
      "category": "Electronics",
      "base_demand": 120,
      "seasonality": "high_winter",
      "price": 89.99,
      "cost": 35.00,
      "current_stock": 245,
      "reorder_point": 50,
      "supplier_lead_time": 14
    },
    {
      "id": "CLTH_001", 
      "name": "Winter Jacket",
      "category": "Clothing",
      "base_demand": 80,
      "seasonality": "winter_peak",
      "price": 129.99,
      "cost": 45.00,
      "current_stock": 156,
      "reorder_point": 30,
      "supplier_lead_time": 21
    },
    {
      "id": "HOME_001",
      "name": "Coffee Maker",
      "category": "Home",
      "base_demand": 95,
      "seasonality": "steady",
      "price": 149.99,
      "cost": 65.00,
      "current_stock": 89,
      "reorder_point": 25,
      "supplier_lead_time": 10
    },
    {
      "id": "SPRT_001",
      "name": "Running Shoes",
      "category": "Sports",
      "base_demand": 110,
      "seasonality": "spring_summer",
      "price": 119.99,
      "cost": 42.00,
      "current_stock": 203,
      "reorder_point": 40,
      "supplier_lead_time": 18
    },
    {
      "id": "BOOK_001",
      "name": "Data Science Handbook",
      "category": "Books",
      "base_demand": 45,
      "seasonality": "back_to_school",
      "price": 49.99,
      "cost": 18.00,
      "current_stock": 67,
      "reorder_point": 15,
      "supplier_lead_time": 7
    }
  ],
  "external_factors": {
    "weather": {"temp": 22, "condition": "sunny", "impact": 0.95},
    "economic": {"gdp_growth": 2.3, "inflation": 3.1, "impact": 1.02},
    "holidays": {"is_holiday": false, "days_to_next": 45, "impact": 1.0},
    "promotions": {"active": true, "discount": 0.15, "impact": 1.25}
  },
  "model_config": {
    "algorithms": ["XGBoost", "LightGBM", "CatBoost", "Random Forest"],
    "ensemble_weights": [0.35, 0.30, 0.25, 0.10],
    "performance_metrics": {
      "mape": 8.2,
      "rmse": 145.3,
      "mae": 98.7,
      "r2_score": 0.94
    }
  }
};

// Global application state
let currentTab = 'dashboard';
let charts = {};
let liveUpdateInterval = null;
let pipelineRunning = false;
let apiRequestCount = 0;

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Supply Chain Optimizer Demo...');
    
    // Initialize all components
    initializeNavigation();
    initializeDashboard();
    initializeForecasting();
    initializeInventory();
    initializeAPI();
    initializePipeline();
    startLiveUpdates();
    
    console.log('Application initialized successfully');
});

// Navigation functionality - Fixed
function initializeNavigation() {
    console.log('Setting up navigation...');
    
    const navTabs = document.querySelectorAll('.nav-tab');
    
    navTabs.forEach((tab, index) => {
        const tabId = tab.getAttribute('data-tab');
        console.log(`Setting up tab: ${tabId}`);
        
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log(`Tab clicked: ${tabId}`);
            switchToTab(tabId);
        });
    });
    
    // Ensure dashboard is active by default
    switchToTab('dashboard');
}

function switchToTab(targetTabId) {
    console.log('Switching to tab:', targetTabId);
    
    const allTabs = document.querySelectorAll('.nav-tab');
    const allContents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all tabs and contents
    allTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    allContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // Add active class to target tab and content
    const targetTab = document.querySelector(`[data-tab="${targetTabId}"]`);
    const targetContent = document.getElementById(targetTabId);
    
    if (targetTab) {
        targetTab.classList.add('active');
        console.log('Activated tab:', targetTabId);
    } else {
        console.error('Target tab not found:', targetTabId);
    }
    
    if (targetContent) {
        targetContent.classList.add('active');
        console.log('Activated content:', targetTabId);
    } else {
        console.error('Target content not found:', targetTabId);
    }
    
    currentTab = targetTabId;
    
    // Initialize tab-specific features
    if (targetTabId === 'dashboard') {
        setTimeout(() => initializeCharts(), 200);
    }
}

// Dashboard initialization
function initializeDashboard() {
    console.log('Initializing dashboard...');
    renderInventoryGrid();
}

function initializeCharts() {
    console.log('Initializing charts...');
    
    // Performance Chart
    const perfCanvas = document.getElementById('performance-chart');
    if (perfCanvas && !charts.performance) {
        const ctx = perfCanvas.getContext('2d');
        charts.performance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Ensemble', 'XGBoost', 'LightGBM', 'CatBoost', 'Random Forest'],
                datasets: [{
                    label: 'MAPE (%)',
                    data: [8.2, 9.1, 8.8, 9.5, 10.3],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'MAPE (%)' }
                    }
                }
            }
        });
    }

    // Accuracy Chart
    const accCanvas = document.getElementById('accuracy-chart');
    if (accCanvas && !charts.accuracy) {
        const ctx = accCanvas.getContext('2d');
        
        // Generate 24 hours of data
        const hours = Array.from({length: 24}, (_, i) => `${String(i).padStart(2, '0')}:00`);
        const accuracyData = hours.map(() => 90 + Math.random() * 8); // 90-98% accuracy
        
        charts.accuracy = new Chart(ctx, {
            type: 'line',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Model Accuracy (%)',
                    data: accuracyData,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        min: 85,
                        max: 100,
                        title: { display: true, text: 'Accuracy (%)' }
                    },
                    x: {
                        title: { display: true, text: 'Time (24h)' }
                    }
                }
            }
        });
    }
}

// Live updates for dashboard
function startLiveUpdates() {
    console.log('Starting live updates...');
    
    liveUpdateInterval = setInterval(() => {
        updateLiveMetrics();
        updateHealthIndicators();
        if (charts.accuracy) {
            updateAccuracyChart();
        }
    }, 3000); // Update every 3 seconds
}

function updateLiveMetrics() {
    const metrics = {
        accuracy: { element: 'accuracy-value', base: 92.4, variation: 0.3 },
        predictions: { element: 'predictions-value', base: 1247, variation: 5 },
        savings: { element: 'savings-value', base: 127, variation: 2, prefix: '$', suffix: 'K' },
        response: { element: 'response-value', base: 73, variation: 8, suffix: 'ms' }
    };

    Object.entries(metrics).forEach(([key, config]) => {
        const element = document.getElementById(config.element);
        if (element) {
            const variation = (Math.random() - 0.5) * 2 * config.variation;
            let newValue = config.base + variation;
            
            if (key === 'predictions') {
                newValue = Math.round(newValue);
            } else if (key === 'accuracy') {
                newValue = newValue.toFixed(1) + '%';
            } else if (key === 'savings') {
                newValue = (config.prefix || '') + Math.round(newValue) + (config.suffix || '');
            } else {
                newValue = Math.round(newValue) + (config.suffix || '');
            }
            
            element.textContent = newValue;
        }
    });
}

function updateHealthIndicators() {
    const indicators = document.querySelectorAll('.health-indicator');
    indicators.forEach(indicator => {
        // Randomly show some health variations
        if (Math.random() < 0.05) { // 5% chance to change
            const classes = ['healthy', 'warning', 'error'];
            indicator.className = 'health-indicator ' + classes[Math.floor(Math.random() * classes.length)];
        }
    });
}

function updateAccuracyChart() {
    if (!charts.accuracy) return;
    
    const dataset = charts.accuracy.data.datasets[0];
    // Remove first data point and add new one
    dataset.data.shift();
    dataset.data.push(90 + Math.random() * 8);
    charts.accuracy.update('none');
}

// Forecasting functionality - Fixed
function initializeForecasting() {
    console.log('Initializing forecasting...');
    
    // Initialize forecast chart placeholder first
    initializeForecastChart();
    
    // Set up event listener for generate button with more robust selection
    setTimeout(() => {
        const generateBtn = document.getElementById('generate-forecast');
        if (generateBtn) {
            generateBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                generateForecast();
            };
            console.log('Forecast generate button initialized');
        } else {
            console.error('Generate forecast button not found');
        }
    }, 100);
}

function initializeForecastChart() {
    const canvas = document.getElementById('forecast-chart');
    if (canvas && !charts.forecast) {
        const ctx = canvas.getContext('2d');
        charts.forecast = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Historical Demand',
                    data: [],
                    borderColor: '#5D878F',
                    backgroundColor: 'rgba(93, 135, 143, 0.1)',
                    borderWidth: 2
                }, {
                    label: 'Forecasted Demand',
                    data: [],
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5]
                }, {
                    label: 'Confidence Interval',
                    data: [],
                    borderColor: 'rgba(31, 184, 205, 0.3)',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    fill: '+1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: true }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Demand (Units)' }
                    },
                    x: {
                        title: { display: true, text: 'Time Period' }
                    }
                }
            }
        });
    }
}

function generateForecast() {
    console.log('Generating forecast...');
    
    const productSelect = document.getElementById('product-select');
    const periodSelect = document.getElementById('forecast-period');
    const promotionSelect = document.getElementById('promotion-active');
    const factorSelect = document.getElementById('external-factor');
    
    if (!productSelect || !periodSelect || !promotionSelect || !factorSelect) {
        console.error('Form elements not found');
        return;
    }
    
    const productId = productSelect.value;
    const forecastPeriod = parseInt(periodSelect.value);
    const promotionActive = promotionSelect.value === 'true';
    const externalFactor = parseFloat(factorSelect.value);
    
    // Find selected product
    const product = appData.products.find(p => p.id === productId);
    if (!product) {
        console.error('Product not found:', productId);
        return;
    }
    
    // Simulate ML prediction
    const prediction = simulateMLPrediction(product, forecastPeriod, promotionActive, externalFactor);
    
    // Update results display
    updateForecastResults(prediction);
    
    // Update chart
    updateForecastChart(prediction);
    
    showToast('Forecast generated successfully!');
}

function simulateMLPrediction(product, period, promotion, externalFactor) {
    const baseDemand = product.base_demand;
    const seasonalityMultiplier = getSeasonalityMultiplier(product.seasonality);
    const promotionMultiplier = promotion ? 1.25 : 1.0;
    const confidenceLevel = 0.85 + Math.random() * 0.10; // 85-95%
    
    // Generate historical data (last 30 days)
    const historical = Array.from({length: 30}, (_, i) => {
        const noise = 0.8 + Math.random() * 0.4; // ±20% variation
        return Math.round(baseDemand * seasonalityMultiplier * noise);
    });
    
    // Generate forecast data
    const forecast = Array.from({length: period}, (_, i) => {
        const trendFactor = 1 + (i * 0.001); // Small upward trend
        const noise = 0.9 + Math.random() * 0.2; // ±10% variation
        return Math.round(baseDemand * seasonalityMultiplier * promotionMultiplier * externalFactor * trendFactor * noise);
    });
    
    const totalDemand = forecast.reduce((sum, val) => sum + val, 0);
    const totalRevenue = totalDemand * product.price;
    
    return {
        historical,
        forecast,
        confidenceLevel,
        totalDemand,
        totalRevenue,
        period
    };
}

function getSeasonalityMultiplier(seasonality) {
    const multipliers = {
        'high_winter': 1.3,
        'winter_peak': 1.5,
        'steady': 1.0,
        'spring_summer': 0.8,
        'back_to_school': 1.2
    };
    return multipliers[seasonality] || 1.0;
}

function updateForecastResults(prediction) {
    const demandEl = document.getElementById('predicted-demand');
    const confidenceEl = document.getElementById('confidence-level');
    const revenueEl = document.getElementById('revenue-forecast');
    
    if (demandEl) demandEl.textContent = `${prediction.totalDemand.toLocaleString()} units`;
    if (confidenceEl) confidenceEl.textContent = `${(prediction.confidenceLevel * 100).toFixed(1)}%`;
    if (revenueEl) revenueEl.textContent = `$${prediction.totalRevenue.toLocaleString()}`;
    
    const resultsEl = document.getElementById('prediction-results');
    if (resultsEl) {
        resultsEl.style.display = 'block';
    }
}

function updateForecastChart(prediction) {
    if (!charts.forecast) return;
    
    const chart = charts.forecast;
    const historicalLabels = Array.from({length: 30}, (_, i) => `Day ${i - 29}`);
    const forecastLabels = Array.from({length: prediction.period}, (_, i) => `Day +${i + 1}`);
    
    chart.data.labels = [...historicalLabels, ...forecastLabels];
    
    // Historical data
    chart.data.datasets[0].data = [...prediction.historical, ...Array(prediction.period).fill(null)];
    
    // Forecast data
    chart.data.datasets[1].data = [...Array(30).fill(null), ...prediction.forecast];
    
    // Confidence interval (upper bound)
    const confidenceUpper = prediction.forecast.map(val => val * (1 + (1 - prediction.confidenceLevel)));
    chart.data.datasets[2].data = [...Array(30).fill(null), ...confidenceUpper];
    
    chart.update();
}

// Inventory optimization - Fixed
function initializeInventory() {
    console.log('Initializing inventory management...');
    
    renderInventoryGrid();
    
    // Set up event listener with more robust selection
    setTimeout(() => {
        const optimizeBtn = document.getElementById('optimize-inventory');
        if (optimizeBtn) {
            optimizeBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                optimizeInventory();
            };
            console.log('Inventory optimize button initialized');
        } else {
            console.error('Optimize inventory button not found');
        }
    }, 100);
}

function renderInventoryGrid() {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    appData.products.forEach(product => {
        const stockLevel = getStockLevel(product);
        const item = document.createElement('div');
        item.className = 'inventory-item';
        
        item.innerHTML = `
            <div class="inventory-header">
                <div class="product-name">${product.name}</div>
                <div class="stock-level ${stockLevel.class}">${stockLevel.label}</div>
            </div>
            <div class="inventory-metrics">
                <div class="inventory-metric">
                    <span class="metric-label-inv">Current Stock:</span>
                    <span class="metric-value-inv">${product.current_stock}</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">Reorder Point:</span>
                    <span class="metric-value-inv">${product.reorder_point}</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">Lead Time:</span>
                    <span class="metric-value-inv">${product.supplier_lead_time} days</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">Unit Cost:</span>
                    <span class="metric-value-inv">$${product.cost}</span>
                </div>
            </div>
        `;
        
        grid.appendChild(item);
    });
}

function getStockLevel(product) {
    const ratio = product.current_stock / product.reorder_point;
    if (ratio > 2) return { class: 'healthy', label: 'Healthy' };
    if (ratio > 1) return { class: 'warning', label: 'Low Stock' };
    return { class: 'critical', label: 'Critical' };
}

function optimizeInventory() {
    console.log('Optimizing inventory...');
    
    const serviceLevelEl = document.getElementById('service-level');
    const holdingCostEl = document.getElementById('holding-cost');
    const orderCostEl = document.getElementById('order-cost');
    const leadTimeVarEl = document.getElementById('lead-time-var');
    
    if (!serviceLevelEl || !holdingCostEl || !orderCostEl || !leadTimeVarEl) {
        console.error('Form elements not found for inventory optimization');
        return;
    }
    
    const serviceLevel = parseFloat(serviceLevelEl.value);
    const holdingCostRate = parseFloat(holdingCostEl.value);
    const orderCost = parseFloat(orderCostEl.value);
    const leadTimeVar = parseFloat(leadTimeVarEl.value);
    
    const recommendations = appData.products.map(product => {
        return optimizeProductInventory(product, serviceLevel, holdingCostRate, orderCost, leadTimeVar);
    });
    
    displayOptimizationResults(recommendations);
    showToast('Inventory optimization completed!');
}

function optimizeProductInventory(product, serviceLevel, holdingCostRate, orderCost, leadTimeVar) {
    // EOQ (Economic Order Quantity) calculation
    const annualDemand = product.base_demand * 365;
    const eoq = Math.sqrt((2 * annualDemand * orderCost) / (product.cost * holdingCostRate));
    
    // Safety stock calculation
    const demandStd = product.base_demand * 0.2; // Assume 20% demand variability
    const leadTimeStd = product.supplier_lead_time * leadTimeVar;
    const zScore = getZScore(serviceLevel);
    const safetyStock = zScore * Math.sqrt((product.supplier_lead_time * demandStd * demandStd) + (product.base_demand * product.base_demand * leadTimeStd * leadTimeStd));
    
    // New reorder point
    const newReorderPoint = Math.ceil((product.base_demand * product.supplier_lead_time) + safetyStock);
    
    // Calculate action needed
    let action = 'Maintain';
    if (product.current_stock < newReorderPoint) {
        action = 'Order Now';
    } else if (product.current_stock > newReorderPoint * 2) {
        action = 'Reduce Stock';
    }
    
    // Cost calculations
    const currentHoldingCost = product.current_stock * product.cost * holdingCostRate / 12; // Monthly
    const optimizedStock = Math.max(newReorderPoint, eoq / 2);
    const optimizedHoldingCost = optimizedStock * product.cost * holdingCostRate / 12;
    
    return {
        product,
        eoq: Math.ceil(eoq),
        newReorderPoint: Math.ceil(newReorderPoint),
        safetyStock: Math.ceil(safetyStock),
        action,
        currentHoldingCost,
        optimizedHoldingCost,
        monthlySavings: Math.max(0, currentHoldingCost - optimizedHoldingCost)
    };
}

function getZScore(serviceLevel) {
    // Approximate Z-scores for common service levels
    const zScores = {
        0.90: 1.28,
        0.95: 1.65,
        0.99: 2.33
    };
    return zScores[serviceLevel] || 1.65;
}

function displayOptimizationResults(recommendations) {
    const grid = document.getElementById('recommendations-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    recommendations.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        
        card.innerHTML = `
            <div class="recommendation-header">
                <div class="recommendation-title">${rec.product.name}</div>
                <div class="recommendation-action">${rec.action}</div>
            </div>
            <div class="recommendation-metrics">
                <div class="inventory-metric">
                    <span class="metric-label-inv">Optimal Order Qty:</span>
                    <span class="metric-value-inv">${rec.eoq}</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">New Reorder Point:</span>
                    <span class="metric-value-inv">${rec.newReorderPoint}</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">Safety Stock:</span>
                    <span class="metric-value-inv">${rec.safetyStock}</span>
                </div>
                <div class="inventory-metric">
                    <span class="metric-label-inv">Monthly Savings:</span>
                    <span class="metric-value-inv">$${rec.monthlySavings.toFixed(0)}</span>
                </div>
            </div>
        `;
        
        grid.appendChild(card);
    });
    
    // Calculate total costs and savings
    const currentTotalCost = recommendations.reduce((sum, rec) => sum + rec.currentHoldingCost, 0);
    const optimizedTotalCost = recommendations.reduce((sum, rec) => sum + rec.optimizedHoldingCost, 0);
    const totalSavings = recommendations.reduce((sum, rec) => sum + rec.monthlySavings, 0);
    
    const currentCostEl = document.getElementById('current-cost');
    const optimizedCostEl = document.getElementById('optimized-cost');
    const savingsEl = document.getElementById('monthly-savings');
    
    if (currentCostEl) currentCostEl.textContent = `$${currentTotalCost.toFixed(0)}`;
    if (optimizedCostEl) optimizedCostEl.textContent = `$${optimizedTotalCost.toFixed(0)}`;
    if (savingsEl) savingsEl.textContent = `$${totalSavings.toFixed(0)}`;
    
    const resultsEl = document.getElementById('optimization-results');
    if (resultsEl) {
        resultsEl.style.display = 'block';
    }
}

// API testing functionality - Fixed
function initializeAPI() {
    console.log('Initializing API testing...');
    
    setTimeout(() => {
        const endpointSelect = document.getElementById('api-endpoint');
        const sendBtn = document.getElementById('send-request');
        const clearBtn = document.getElementById('clear-response');
        
        if (endpointSelect) {
            endpointSelect.onchange = updateRequestBody;
            updateRequestBody(); // Initialize
            console.log('API endpoint selector initialized');
        }
        
        if (sendBtn) {
            sendBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                sendAPIRequest();
            };
            console.log('API send button initialized');
        }
        
        if (clearBtn) {
            clearBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                clearAPIResponse();
            };
            console.log('API clear button initialized');
        }
    }, 100);
}

function updateRequestBody() {
    const endpointSelect = document.getElementById('api-endpoint');
    const requestBody = document.getElementById('request-body');
    if (!endpointSelect || !requestBody) return;
    
    const endpoint = endpointSelect.value;
    
    const bodies = {
        predict: JSON.stringify({
            "product_id": "ELEC_001",
            "forecast_days": 14,
            "external_factors": {
                "promotion_active": true,
                "weather_impact": 0.95,
                "economic_factor": 1.02
            }
        }, null, 2),
        
        batch: JSON.stringify({
            "requests": [
                {
                    "product_id": "ELEC_001",
                    "forecast_days": 7
                },
                {
                    "product_id": "CLTH_001", 
                    "forecast_days": 14
                }
            ]
        }, null, 2),
        
        optimize: JSON.stringify({
            "products": ["ELEC_001", "CLTH_001", "HOME_001"],
            "service_level": 0.95,
            "holding_cost_rate": 0.20,
            "order_cost": 50
        }, null, 2),
        
        health: '// GET request - no body needed'
    };
    
    requestBody.value = bodies[endpoint] || '';
}

function sendAPIRequest() {
    console.log('Sending API request...');
    
    const endpointSelect = document.getElementById('api-endpoint');
    if (!endpointSelect) return;
    
    const endpoint = endpointSelect.value;
    const startTime = Date.now();
    
    // Simulate API call
    setTimeout(() => {
        const responseTime = Date.now() - startTime;
        const response = generateAPIResponse(endpoint);
        
        displayAPIResponse(response, responseTime);
        updateAPIMetrics();
        
        showToast('API request completed!');
    }, 50 + Math.random() * 100); // 50-150ms simulated response time
}

function generateAPIResponse(endpoint) {
    const responses = {
        predict: {
            "status": "success",
            "prediction": {
                "product_id": "ELEC_001",
                "forecast_days": 14,
                "predicted_demand": [145, 152, 148, 156, 162, 158, 164, 167, 172, 169, 175, 178, 174, 181],
                "confidence_intervals": {
                    "lower": [135, 142, 138, 146, 152, 148, 154, 157, 162, 159, 165, 168, 164, 171],
                    "upper": [155, 162, 158, 166, 172, 168, 174, 177, 182, 179, 185, 188, 184, 191]
                },
                "model_confidence": 0.89,
                "feature_importance": {
                    "historical_sales_30d": 0.85,
                    "seasonal_index": 0.72,
                    "promotion_impact": 0.68,
                    "external_factors": 0.45
                }
            },
            "model_info": {
                "ensemble_models": ["XGBoost", "LightGBM", "CatBoost"],
                "model_version": "v2.3.1",
                "training_date": "2024-01-15T10:30:00Z"
            },
            "processing_time_ms": 78
        },
        
        batch: {
            "status": "success",
            "results": [
                {
                    "product_id": "ELEC_001",
                    "predicted_demand": [145, 152, 148, 156, 162, 158, 164],
                    "total_demand": 1085,
                    "confidence": 0.89
                },
                {
                    "product_id": "CLTH_001",
                    "predicted_demand": [98, 102, 95, 108, 115, 112, 120, 118, 125, 122, 128, 135, 132, 140],
                    "total_demand": 1650,
                    "confidence": 0.87
                }
            ],
            "processing_time_ms": 142
        },
        
        optimize: {
            "status": "success",
            "optimizations": [
                {
                    "product_id": "ELEC_001",
                    "current_stock": 245,
                    "optimal_order_quantity": 186,
                    "reorder_point": 65,
                    "safety_stock": 28,
                    "action": "Maintain",
                    "cost_savings_monthly": 45.50
                },
                {
                    "product_id": "CLTH_001",
                    "current_stock": 156,
                    "optimal_order_quantity": 142,
                    "reorder_point": 42,
                    "safety_stock": 18,
                    "action": "Order Now",
                    "cost_savings_monthly": 32.75
                },
                {
                    "product_id": "HOME_001",
                    "current_stock": 89,
                    "optimal_order_quantity": 128,
                    "reorder_point": 35,
                    "safety_stock": 15,
                    "action": "Order Now",
                    "cost_savings_monthly": 28.25
                }
            ],
            "total_monthly_savings": 106.50,
            "service_level_achieved": 0.96,
            "processing_time_ms": 95
        },
        
        health: {
            "status": "healthy",
            "services": {
                "api": "online",
                "database": "online",
                "ml_models": "online",
                "cache": "online"
            },
            "performance": {
                "avg_response_time_ms": 87,
                "requests_per_minute": 245,
                "error_rate": 0.003,
                "cpu_usage": 0.23,
                "memory_usage": 0.67
            },
            "model_status": {
                "ensemble_accuracy": 0.924,
                "last_training": "2024-01-15T10:30:00Z",
                "predictions_today": 1247
            },
            "uptime": "99.97%",
            "version": "v2.3.1"
        }
    };
    
    return responses[endpoint] || { "error": "Unknown endpoint" };
}

function displayAPIResponse(response, responseTime) {
    const statusEl = document.getElementById('response-status');
    const timeEl = document.getElementById('response-time');
    const contentEl = document.getElementById('response-content');
    
    if (statusEl) {
        statusEl.textContent = response.status === 'success' || response.status === 'healthy' ? '200 OK' : '400 Error';
        statusEl.className = 'status-code ' + (response.status === 'success' || response.status === 'healthy' ? 'success' : 'error');
    }
    
    if (timeEl) {
        timeEl.textContent = `${responseTime}ms`;
    }
    
    if (contentEl) {
        contentEl.textContent = JSON.stringify(response, null, 2);
    }
    
    apiRequestCount++;
}

function clearAPIResponse() {
    const statusEl = document.getElementById('response-status');
    const timeEl = document.getElementById('response-time');
    const contentEl = document.getElementById('response-content');
    
    if (statusEl) {
        statusEl.textContent = 'Ready';
        statusEl.className = 'status-code';
    }
    if (timeEl) timeEl.textContent = '-';
    if (contentEl) contentEl.textContent = 'Click "Send Request" to see API response';
}

function updateAPIMetrics() {
    const avgResponseEl = document.getElementById('avg-response');
    const successRateEl = document.getElementById('success-rate');
    const requestsCountEl = document.getElementById('requests-count');
    const errorCountEl = document.getElementById('error-count');
    
    if (avgResponseEl) {
        const variation = Math.random() * 20 - 10; // ±10ms
        avgResponseEl.textContent = Math.round(87 + variation) + 'ms';
    }
    
    if (requestsCountEl) {
        requestsCountEl.textContent = (1247 + apiRequestCount).toString();
    }
    
    // Simulate other metrics with small variations
    if (successRateEl) {
        const rate = 99.7 + (Math.random() - 0.5) * 0.2;
        successRateEl.textContent = rate.toFixed(1) + '%';
    }
}

// Pipeline simulation - Fixed
function initializePipeline() {
    console.log('Initializing pipeline simulation...');
    
    setTimeout(() => {
        const startBtn = document.getElementById('start-pipeline');
        const resetBtn = document.getElementById('reset-pipeline');
        
        if (startBtn) {
            startBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                startPipelineSimulation();
            };
            console.log('Pipeline start button initialized');
        }
        
        if (resetBtn) {
            resetBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                resetPipelineSimulation();
            };
            console.log('Pipeline reset button initialized');
        }
    }, 100);
}

function startPipelineSimulation() {
    if (pipelineRunning) return;
    
    console.log('Starting pipeline simulation...');
    pipelineRunning = true;
    
    const startBtn = document.getElementById('start-pipeline');
    if (startBtn) {
        startBtn.disabled = true;
        startBtn.textContent = '⏳ Pipeline Running...';
    }
    
    const stages = ['ingestion', 'validation', 'transformation', 'training', 'deployment'];
    let currentStageIndex = 0;
    
    function runNextStage() {
        if (currentStageIndex >= stages.length) {
            // Pipeline completed
            pipelineRunning = false;
            if (startBtn) {
                startBtn.disabled = false;
                startBtn.textContent = '▶️ Start Full Pipeline';
            }
            addPipelineLog('✅ Pipeline completed successfully!');
            showToast('Data pipeline completed successfully!');
            return;
        }
        
        const stageName = stages[currentStageIndex];
        runPipelineStage(stageName, () => {
            currentStageIndex++;
            setTimeout(runNextStage, 500); // Short delay between stages
        });
    }
    
    // Clear logs
    const logsEl = document.getElementById('pipeline-logs-content');
    if (logsEl) {
        logsEl.textContent = 'Starting pipeline...\n';
    }
    
    runNextStage();
}

function runPipelineStage(stageName, onComplete) {
    const stage = document.querySelector(`[data-stage="${stageName}"]`);
    const statusEl = document.getElementById(`status-${stageName}`);
    const progressEl = document.getElementById(`progress-${stageName}`);
    const textEl = document.getElementById(`text-${stageName}`);
    
    if (!stage || !statusEl || !progressEl || !textEl) {
        console.error('Pipeline stage elements not found for:', stageName);
        onComplete();
        return;
    }
    
    // Mark stage as active
    stage.classList.add('active');
    statusEl.textContent = 'Running';
    statusEl.classList.add('running');
    
    addPipelineLog(`📋 Starting ${getStageDisplayName(stageName)}...`);
    
    let progress = 0;
    const duration = 2000 + Math.random() * 2000; // 2-4 seconds per stage
    const interval = 50; // Update every 50ms
    const increment = (100 * interval) / duration;
    
    const progressInterval = setInterval(() => {
        progress = Math.min(100, progress + increment + Math.random() * 2);
        
        progressEl.style.width = `${progress}%`;
        textEl.textContent = `${Math.round(progress)}%`;
        
        // Add some log messages during processing
        if (progress > 25 && progress < 30) {
            addPipelineLog(getStageLog(stageName, 'start'));
        } else if (progress > 60 && progress < 65) {
            addPipelineLog(getStageLog(stageName, 'middle'));
        }
        
        if (progress >= 100) {
            clearInterval(progressInterval);
            
            // Mark stage as completed
            stage.classList.remove('active');
            stage.classList.add('completed');
            statusEl.textContent = 'Completed';
            statusEl.classList.remove('running');
            statusEl.classList.add('completed');
            progressEl.classList.add('completed');
            
            addPipelineLog(`✅ ${getStageDisplayName(stageName)} completed successfully`);
            
            onComplete();
        }
    }, interval);
}

function getStageDisplayName(stageName) {
    const names = {
        'ingestion': 'Data Ingestion',
        'validation': 'Data Validation',
        'transformation': 'Feature Engineering',
        'training': 'Model Training',
        'deployment': 'Model Deployment'
    };
    return names[stageName] || stageName;
}

function getStageLog(stageName, phase) {
    const logs = {
        'ingestion': {
            'start': '📊 Loading data from 5 sources...',
            'middle': '📊 Processed 2.3M records, validating schemas...'
        },
        'validation': {
            'start': '✅ Running 12 data quality checks...',
            'middle': '✅ Found 3 anomalies, applying corrections...'
        },
        'transformation': {
            'start': '⚙️ Generating 47 features...',
            'middle': '⚙️ Feature correlation analysis completed'
        },
        'training': {
            'start': '🤖 Training ensemble with 4 models...',
            'middle': '🤖 Hyperparameter optimization in progress...'
        },
        'deployment': {
            'start': '🚀 Building container image...',
            'middle': '🚀 Deploying to production environment...'
        }
    };
    
    return logs[stageName]?.[phase] || `Processing ${stageName}...`;
}

function addPipelineLog(message) {
    const logsEl = document.getElementById('pipeline-logs-content');
    if (logsEl) {
        const timestamp = new Date().toLocaleTimeString();
        logsEl.textContent += `[${timestamp}] ${message}\n`;
        logsEl.scrollTop = logsEl.scrollHeight;
    }
}

function resetPipelineSimulation() {
    pipelineRunning = false;
    
    // Reset button
    const startBtn = document.getElementById('start-pipeline');
    if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = '▶️ Start Full Pipeline';
    }
    
    // Reset all stages
    const stages = document.querySelectorAll('.stage');
    stages.forEach(stage => {
        stage.classList.remove('active', 'completed');
        
        const stageName = stage.getAttribute('data-stage');
        const statusEl = document.getElementById(`status-${stageName}`);
        const progressEl = document.getElementById(`progress-${stageName}`);
        const textEl = document.getElementById(`text-${stageName}`);
        
        if (statusEl) {
            statusEl.textContent = 'Pending';
            statusEl.className = 'stage-status';
        }
        if (progressEl) {
            progressEl.style.width = '0%';
            progressEl.className = 'progress-fill';
        }
        if (textEl) {
            textEl.textContent = '0%';
        }
    });
    
    // Reset logs
    const logsEl = document.getElementById('pipeline-logs-content');
    if (logsEl) {
        logsEl.textContent = 'Pipeline ready to start...';
    }
    
    showToast('Pipeline reset complete!');
}

// Utility functions
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast?.querySelector('.toast-message');
    const toastIcon = toast?.querySelector('.toast-icon');
    
    if (!toast) return;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    if (toastIcon) toastIcon.textContent = icons[type] || icons.success;
    if (toastMessage) toastMessage.textContent = message;
    
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (liveUpdateInterval) {
        clearInterval(liveUpdateInterval);
    }
    
    // Cleanup charts
    Object.values(charts).forEach(chart => {
        if (chart && typeof chart.destroy === 'function') {
            chart.destroy();
        }
    });
});

console.log('Supply Chain Optimizer Demo loaded successfully!');
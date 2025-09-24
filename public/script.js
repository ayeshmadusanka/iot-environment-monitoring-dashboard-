let chart;
const maxDataPoints = 20;
const chartData = {
    labels: [],
    datasets: [{
        label: 'Temperature (°C)',
        data: [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
    }, {
        label: 'Humidity (%)',
        data: [],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4
    }, {
        label: 'Gas Level (ppm)',
        data: [],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        yAxisID: 'y1'
    }]
};

const chartConfig = {
    type: 'line',
    data: chartData,
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: {
                    display: true,
                    text: 'Temperature (°C) / Humidity (%)'
                }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: {
                    display: true,
                    text: 'Gas Level (ppm)'
                },
                grid: {
                    drawOnChartArea: false,
                }
            }
        },
        plugins: {
            legend: {
                display: true,
                position: 'top'
            }
        }
    }
};

function initChart() {
    const ctx = document.getElementById('sensorChart').getContext('2d');
    chart = new Chart(ctx, chartConfig);
}

function updateChart(data) {
    const now = new Date().toLocaleTimeString();

    if (chartData.labels.length >= maxDataPoints) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
        chartData.datasets[1].data.shift();
        chartData.datasets[2].data.shift();
    }

    chartData.labels.push(now);
    chartData.datasets[0].data.push(data.temperature.toFixed(1));
    chartData.datasets[1].data.push(data.humidity.toFixed(1));
    chartData.datasets[2].data.push(data.gasLevel.toFixed(0));

    chart.update('none');
}

function updateDisplay(data) {
    document.getElementById('temperature').textContent = `${data.temperature.toFixed(1)}°C`;
    document.getElementById('humidity').textContent = `${data.humidity.toFixed(1)}%`;
    document.getElementById('gasLevel').textContent = `${data.gasLevel.toFixed(0)} ppm`;

    updateStatus('temp-status', data.temperature, 15, 30);
    updateStatus('humidity-status', data.humidity, 30, 80);
    updateGasStatus(data.gasLevel);

    document.getElementById('last-update').textContent =
        `Last updated: ${new Date(data.timestamp).toLocaleString()}`;
}

function updateStatus(elementId, value, lowThreshold, highThreshold) {
    const element = document.getElementById(elementId);

    if (value < lowThreshold || value > highThreshold) {
        element.textContent = 'Warning';
        element.className = 'px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800';
    } else {
        element.textContent = 'Normal';
        element.className = 'px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800';
    }
}

function updateGasStatus(gasLevel) {
    const element = document.getElementById('gas-status');

    if (gasLevel > 400) {
        element.textContent = 'High';
        element.className = 'px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800';
    } else if (gasLevel > 350) {
        element.textContent = 'Warning';
        element.className = 'px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800';
    } else {
        element.textContent = 'Normal';
        element.className = 'px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800';
    }
}

function updateConnectionStatus(connected) {
    const statusDot = document.getElementById('connection-status');
    const statusText = document.getElementById('connection-text');

    if (connected) {
        statusDot.className = 'w-3 h-3 rounded-full bg-green-500 mr-2';
        statusText.textContent = 'Connected';
    } else {
        statusDot.className = 'w-3 h-3 rounded-full bg-red-500 mr-2';
        statusText.textContent = 'Disconnected';
    }
}

async function fetchSensorData() {
    try {
        const response = await fetch('/api/sensors');
        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        updateDisplay(data);
        updateChart(data);
        updateConnectionStatus(true);
    } catch (error) {
        console.error('Error fetching sensor data:', error);
        updateConnectionStatus(false);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initChart();
    fetchSensorData();
    setInterval(fetchSensorData, 2000);
});
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

let sensorData = {
  temperature: 25.5,
  humidity: 65.2,
  gasLevel: 350
};

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/sensors', (req, res) => {
  res.json({
    ...sensorData,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/sensors', (req, res) => {
  const { temperature, humidity, gasLevel } = req.body;

  if (temperature !== undefined) sensorData.temperature = temperature;
  if (humidity !== undefined) sensorData.humidity = humidity;
  if (gasLevel !== undefined) sensorData.gasLevel = gasLevel;

  res.json({ success: true, data: sensorData });
});

function simulateSensorData() {
  sensorData.temperature = 20 + Math.random() * 15;
  sensorData.humidity = 40 + Math.random() * 40;
  sensorData.gasLevel = 300 + Math.random() * 200;
}

setInterval(simulateSensorData, 5000);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
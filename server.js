const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

const readings = {};  


app.post('/data/:id', (req, res) => {
  const { id } = req.params;
  const { temperature, humidity } = req.body;

  if (typeof temperature !== 'number' || typeof humidity !== 'number') {
    return res.status(400).json({ error: "temperature and humidity must be numbers" });
  }

  if (!readings[id]) readings[id] = [];

  const entry = {
    id,
    temperature: parseFloat(temperature.toFixed(1)),
    humidity:    parseFloat(humidity.toFixed(1)),
    recorded_at: new Date().toISOString()
  };

  readings[id].push(entry);
  if (readings[id].length > 50) readings[id].shift();

  console.log(`[DATA] ${id} → ${entry.temperature}°C  ${entry.humidity}%`);
  res.json({ status: "ok", ...entry });
});


app.get('/data/:id', (req, res) => {
  const list = readings[req.params.id];
  if (!list || !list.length) return res.status(404).json({ error: "No data yet" });
  res.json(list[list.length - 1]);
});


app.get('/history/:id', (req, res) => {
  res.json(readings[req.params.id] || []);
});


app.get('/', (req, res) => {
  res.json({
    status: "WeatherExcel API running",
    active_devices: Object.keys(readings),
    endpoints: {
      "POST /data/:id":    "Send temperature & humidity",
      "GET  /data/:id":    "Get latest reading",
      "GET  /history/:id": "Get last 50 readings"
    }
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🌤  WeatherExcel API running on http://localhost:${port}`);
});
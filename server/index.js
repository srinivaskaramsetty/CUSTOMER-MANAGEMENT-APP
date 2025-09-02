const express = require('express');
const cors = require('cors');
const customerRoutes = require('./customerRoutes');
const addressRoutes = require('./addressRoutes');
require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', customerRoutes);
app.use('/api', addressRoutes);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

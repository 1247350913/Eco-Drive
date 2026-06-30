require('dotenv').config();
const mongoose = require('mongoose');

const connectStr = process.env.MONGODB_URI;

// Clear Warning
mongoose.set('strictQuery', true);

// Connect to the MongoDB cluster
mongoose.connect(connectStr, {},
  (err) => {
    if (err) { console.log('ERROR: ', err) }
    else { console.log('mongoose is connected') }
  }
);

module.exports = mongoose.connection;

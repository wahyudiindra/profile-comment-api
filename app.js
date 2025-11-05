'use strict';

const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// configure template + static lookup paths so the app can start from any cwd
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// routes
app.use('/', require('./routes/profile')());

// start server
const server = app.listen(port, () => {
  console.log('Express started. Listening on %s', port);
});

module.exports = server;

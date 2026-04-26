const { get_client_ip } = require('../../utils/ip');

function get_client_ip_controller(req, res) {
  const ip = get_client_ip(req);
  res.json({ ip: ip });
}

module.exports = get_client_ip_controller;

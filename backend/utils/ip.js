function get_client_ip(req) {
  const forwarded_for = req.headers['x-forwarded-for'];
  if (forwarded_for) {
    const ips = forwarded_for.split(',');
    return ips[0].trim();
  }
  
  const real_ip = req.headers['x-real-ip'];
  if (real_ip) {
    return real_ip;
  }
  
  return req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || 'unknown';
}

module.exports = {
  get_client_ip
};

const crypto = require('crypto');

function hash_password(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verify_password(password, hashed_password) {
  if (!hashed_password) {
    return false;
  }
  const [salt, hash] = hashed_password.split(':');
  const computed_hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return computed_hash === hash;
}

module.exports = {
  hash_password,
  verify_password
};

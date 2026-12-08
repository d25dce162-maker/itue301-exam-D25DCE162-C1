// MS + timestamp + 4 random digits, e.g. MS17338123456781234
module.exports = () => `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

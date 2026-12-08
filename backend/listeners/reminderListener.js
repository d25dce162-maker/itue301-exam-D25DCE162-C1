const appointmentEvents = require('../events/appointmentEvents');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Called once from server.js
const registerReminderListener = () => {
  appointmentEvents.on('appointment-booked', async (data) => {
    try {
      console.log(`[REMINDER] start ${new Date().toISOString()} appt=${data.appointmentNo} doctor=${data.doctorName} date=${data.date} slot=${data.timeSlot}`);
      await sleep(2000); // simulated SMS delivery
      console.log(`[REMINDER] done ${new Date().toISOString()} appt=${data.appointmentNo}`);
    } catch (err) {
      console.error('[REMINDER] failed:', err.message); // never crash the server
    }
  });
};
module.exports = registerReminderListener;

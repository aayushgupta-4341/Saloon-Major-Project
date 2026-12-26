const mongoose = require("mongoose");
const Notification = require("./models/Notification");

// Simple job queue (MongoDB me), Redis ki zaroorat nahi
const Job = mongoose.model("Job", new mongoose.Schema({
  data: Object,
  tries: { type: Number, default: 0 },
  runAt: { type: Date, default: Date.now, index: true },
}));

const addJob = (data) => Job.create({ data });

async function runOne() {
  // job 60 second ke liye lock hoti hai, fail ho to dobara chalegi
  const job = await Job.findOneAndUpdate(
    { runAt: { $lte: new Date() }, tries: { $lt: 5 } },
    { runAt: new Date(Date.now() + 60000), $inc: { tries: 1 } }
  );
  if (!job) return false;
  await Notification.create(job.data);
  await job.deleteOne();
  return true;
}

function startWorker() {
  const loop = async () => {
    let found = false;
    try {
      found = await runOne();
    } catch (error) {
      console.log("Job failed:", error.message);
    }
    setTimeout(loop, found ? 0 : 1000);
  };
  loop();
}

module.exports = { addJob, startWorker };

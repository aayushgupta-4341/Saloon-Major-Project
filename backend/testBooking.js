
const mongoose = require("mongoose");
const Booking = require("./models/Booking");

const statuses = [
  "Pending",
  "Accepted",
  "Rejected",
  "Rescheduled",
  "Confirmed",
  "Completed",
  "Cancelled",
];

async function testBookingStatuses() {
  console.log("Starting Booking Status Tests...\n");

  for (const status of statuses) {
    const testBooking = new Booking({
      customerId: new mongoose.Types.ObjectId(),
      stylistId: new mongoose.Types.ObjectId(),

      services: [
        {
          serviceName: "Haircut",
          price: 300,
          duration: 30,
        },
      ],

      address: "Ghaziabad",
      totalAmount: 300,
      appointmentDate: new Date(),
      appointmentTime: "11:00 AM",
      status: status,
    });

    try {
      await testBooking.validate();
      console.log(`PASS: ${status}`);
    } catch (error) {
      console.log(`FAIL: ${status}`);
      console.log(error.message);
    }
  }

  console.log("\nBooking Status Testing Completed!");
}

testBookingStatuses();

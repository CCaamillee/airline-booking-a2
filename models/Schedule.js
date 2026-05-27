import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema(
  {
    flightNumber: { type: String, required: true, index: true },
    originCode: { type: String, required: true, index: true },
    originName: { type: String, required: true },
    destinationCode: { type: String, required: true, index: true },
    destinationName: { type: String, required: true },
    aircraft: { type: String, required: true },
    capacity: { type: Number, required: true },
    price: { type: Number, required: true },
    currency: { type: String, default: "NZD" },

    departureTime: { type: Date, required: true, index: true },
    arrivalTime: { type: Date, required: true },
    departureLocal: { type: String, required: true },
    arrivalLocal: { type: String, required: true },
    departureTimezone: { type: String, required: true },
    arrivalTimezone: { type: String, required: true },

    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

ScheduleSchema.virtual("activeBookings", {
  ref: "Booking",
  localField: "_id",
  foreignField: "scheduleId",
  match: { status: "confirmed" }
});

export default mongoose.models.Schedule || mongoose.model("Schedule", ScheduleSchema);

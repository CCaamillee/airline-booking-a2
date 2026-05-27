import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    bookingReference: { type: String, required: true, unique: true, index: true },
    scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule", required: true, index: true },
    passenger: {
      title: { type: String, default: "" },
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true, index: true }
    },
    pricePaid: { type: Number, required: true },
    currency: { type: String, default: "NZD" },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed", index: true },
    cancelledAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

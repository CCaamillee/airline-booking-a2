import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";

export async function GET(_request, { params }) {
  try {
    await connectDB();
    const schedule = await Schedule.findById(params.id).lean();
    if (!schedule) {
      return NextResponse.json({ error: "Scheduled flight not found" }, { status: 404 });
    }

    const bookedSeats = await Booking.countDocuments({ scheduleId: params.id, status: "confirmed" });
    return NextResponse.json({
      ...schedule,
      bookedSeats,
      seatsRemaining: Math.max(schedule.capacity - bookedSeats, 0),
      isFull: bookedSeats >= schedule.capacity
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch scheduled flight" }, { status: 500 });
  }
}

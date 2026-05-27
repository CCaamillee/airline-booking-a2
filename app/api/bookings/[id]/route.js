import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";

export async function GET(_request, { params }) {
  try {
    await connectDB();
    const booking = await Booking.findById(params.id).populate("scheduleId").lean();
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json(booking);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await connectDB();
    const booking = await Booking.findById(params.id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    return NextResponse.json({ message: "Booking cancelled", booking });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 });
  }
}

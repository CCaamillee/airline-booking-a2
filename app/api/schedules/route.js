import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";

function startOfDay(dateText) {
  const d = new Date(`${dateText}T00:00:00+10:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function endOfDay(dateText) {
  const d = new Date(`${dateText}T23:59:59+12:45`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const orig = searchParams.get("orig") || searchParams.get("origin");
    const dest = searchParams.get("dest") || searchParams.get("destination");
    const date1 = searchParams.get("date1");
    const date2 = searchParams.get("date2");

    const query = {};

    if (orig) query.originCode = orig.toUpperCase();
    if (dest) query.destinationCode = dest.toUpperCase();

    if (date1 || date2) {
      query.departureTime = {};
      if (date1) {
        const d1 = startOfDay(date1);
        if (!d1) return NextResponse.json({ error: "Invalid date1" }, { status: 400 });
        const todayUTC = new Date().toISOString().slice(0,10);
        const isToday = date1 === todayUTC ||
                        date1 === new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString().slice(0,10);
        query.departureTime.$gte = isToday ? new Date() : d1;
      }
      if (date2) {
        const d2 = endOfDay(date2);
        if (!d2) return NextResponse.json({ error: "Invalid date2" }, { status: 400 });
        query.departureTime.$lte = d2;
      }
    }

    const schedules = await Schedule.find(query).sort({ departureTime: 1 }).lean();
    const scheduleIds = schedules.map((s) => s._id);

    const bookingCounts = await Booking.aggregate([
      { $match: { scheduleId: { $in: scheduleIds }, status: "confirmed" } },
      { $group: { _id: "$scheduleId", count: { $sum: 1 } } }
    ]);

    const countMap = new Map(bookingCounts.map((item) => [String(item._id), item.count]));

    const result = schedules.map((schedule) => {
      const bookedSeats = countMap.get(String(schedule._id)) || 0;
      return {
        ...schedule,
        bookedSeats,
        seatsRemaining: Math.max(schedule.capacity - bookedSeats, 0),
        isFull: bookedSeats >= schedule.capacity
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch schedules" }, { status: 500 });
  }
}

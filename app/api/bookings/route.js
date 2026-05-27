import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";

function makeReference() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "DF-";
  for (let i = 0; i < 6; i += 1) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  return code;
}

async function createUniqueReference() {
  for (let i = 0; i < 10; i += 1) {
    const ref = makeReference();
    const existing = await Booking.findOne({ bookingReference: ref });
    if (!existing) return ref;
  }
  throw new Error("Could not generate a unique booking reference");
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { scheduleId, title, firstName, lastName, email } = body;

    if (!scheduleId || !firstName || !lastName || !email) {
      return NextResponse.json({ error: "Schedule, first name, last name and email are required." }, { status: 400 });
    }

    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) {
      return NextResponse.json({ error: "Scheduled flight not found." }, { status: 404 });
    }

    const activeBookings = await Booking.countDocuments({ scheduleId, status: "confirmed" });
    if (activeBookings >= schedule.capacity) {
      return NextResponse.json({ error: "This scheduled flight is full." }, { status: 409 });
    }

    const bookingReference = await createUniqueReference();
    const booking = await Booking.create({
      bookingReference,
      scheduleId,
      passenger: {
        title: title || "",
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase()
      },
      pricePaid: schedule.price,
      currency: schedule.currency,
      status: "confirmed"
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const ref = searchParams.get("ref");

    const query = {};
    if (email) query["passenger.email"] = email.trim().toLowerCase();
    if (ref) query.bookingReference = ref.trim().toUpperCase();

    if (!email && !ref) {
      return NextResponse.json({ error: "Please provide email or ref." }, { status: 400 });
    }

    const bookings = await Booking.find(query)
      .populate("scheduleId")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(bookings);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

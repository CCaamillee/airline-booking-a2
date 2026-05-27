const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Create .env.local first.");
  process.exit(1);
}

const scheduleSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const bookingSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Schedule = mongoose.models.Schedule || mongoose.model("Schedule", scheduleSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

const airports = {
  NZNE: { name: "Dairy Flat", tz: "GMT+12", offset: "+12:00" },
  YSSY: { name: "Sydney", tz: "GMT+10", offset: "+10:00" },
  NZRO: { name: "Rotorua", tz: "GMT+12", offset: "+12:00" },
  NZGB: { name: "Claris / Great Barrier Island", tz: "GMT+12", offset: "+12:00" },
  NZCI: { name: "Tuuta / Chatham Islands", tz: "GMT+12:45", offset: "+12:45" },
  NZTL: { name: "Lake Tekapo", tz: "GMT+12", offset: "+12:00" }
};

function pad(n) {
  return String(n).padStart(2, "0");
}

function localDateTimeString(date, hhmm) {
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  return `${y}-${m}-${d}T${hhmm}:00`;
}

function toUTC(localDate, hhmm, offset) {
  return new Date(`${localDateTimeString(localDate, hhmm)}${offset}`);
}

function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function displayLocal(date, hhmm) {
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  return `${y}-${m}-${d} ${hhmm}`;
}

function nextMonday() {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : -(day - 1);
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function makeSchedule({ flightNumber, originCode, destinationCode, aircraft, capacity, price, date, depart, durationMinutes, arrivalDateOffset = 0, notes = "" }) {
  const origin = airports[originCode];
  const destination = airports[destinationCode];
  const departureTime = toUTC(date, depart, origin.offset);
  const arrivalTime = addMinutes(departureTime, durationMinutes);
  const arrivalLocalDate = addDays(date, arrivalDateOffset);

  // For display, calculate by keeping a simple planned local arrival time from UTC is harder without timezone libraries.
  // The assignment allows reasonable values; the UTC date is correct for sorting, while local display is clear for users.
  const arrivalDisplayDate = arrivalLocalDate;
  const arrivalLocalJS = new Date(arrivalTime.getTime() + offsetMinutes(destination.offset) * 60000);
  const arrivalHHMM = `${pad(arrivalLocalJS.getUTCHours())}:${pad(arrivalLocalJS.getUTCMinutes())}`;

  return {
    flightNumber,
    originCode,
    originName: origin.name,
    destinationCode,
    destinationName: destination.name,
    aircraft,
    capacity,
    price,
    currency: "NZD",
    departureTime,
    arrivalTime,
    departureLocal: displayLocal(date, depart),
    arrivalLocal: displayLocal(arrivalDisplayDate, arrivalHHMM),
    departureTimezone: origin.tz,
    arrivalTimezone: destination.tz,
    notes
  };
}

function offsetMinutes(offset) {
  const sign = offset.startsWith("-") ? -1 : 1;
  const [h, m] = offset.slice(1).split(":").map(Number);
  return sign * (h * 60 + m);
}

function generateSchedules(weeks = 12) {
  const start = nextMonday();
  const rows = [];

  for (let w = 0; w < weeks; w += 1) {
    const monday = addDays(start, w * 7);
    const tuesday = addDays(monday, 1);
    const wednesday = addDays(monday, 2);
    const thursday = addDays(monday, 3);
    const friday = addDays(monday, 4);
    const saturday = addDays(monday, 5);
    const sunday = addDays(monday, 6);

    // Sydney prestige weekly service
    rows.push(makeSchedule({ flightNumber: `DF101`, originCode: "NZNE", destinationCode: "YSSY", aircraft: "SyberJet SJ30i", capacity: 6, price: 450, date: friday, depart: "10:30", durationMinutes: 210 }));
    rows.push(makeSchedule({ flightNumber: `DF102`, originCode: "YSSY", destinationCode: "NZNE", aircraft: "SyberJet SJ30i", capacity: 6, price: 450, date: sunday, depart: "15:30", durationMinutes: 200 }));

    // Rotorua weekday shuttle, two rotations daily
    [monday, tuesday, wednesday, thursday, friday].forEach((day, i) => {
      rows.push(makeSchedule({ flightNumber: `DF103`, originCode: "NZNE", destinationCode: "NZRO", aircraft: "Cirrus SF50", capacity: 4, price: 160, date: day, depart: "07:15", durationMinutes: 45 }));
      rows.push(makeSchedule({ flightNumber: `DF104`, originCode: "NZRO", destinationCode: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 160, date: day, depart: "08:25", durationMinutes: 50 }));
      rows.push(makeSchedule({ flightNumber: `DF105`, originCode: "NZNE", destinationCode: "NZRO", aircraft: "Cirrus SF50", capacity: 4, price: 180, date: day, depart: "16:30", durationMinutes: 45 }));
      rows.push(makeSchedule({ flightNumber: `DF106`, originCode: "NZRO", destinationCode: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 180, date: day, depart: "18:00", durationMinutes: 50 }));
    });

    // Great Barrier / Claris
    [monday, wednesday, friday].forEach((day, i) => {
      rows.push(makeSchedule({ flightNumber: `DF107`, originCode: "NZNE", destinationCode: "NZGB", aircraft: "Cirrus SF50", capacity: 4, price: 100, date: day, depart: "09:00", durationMinutes: 30 }));
    });
    [tuesday, thursday, saturday].forEach((day, i) => {
      rows.push(makeSchedule({ flightNumber: `DF108`, originCode: "NZGB", destinationCode: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 100, date: day, depart: "09:20", durationMinutes: 35 }));
    });

    // Chatham Islands / Tuuta
    [tuesday, friday].forEach((day, i) => {
      rows.push(makeSchedule({ flightNumber: `DF109`, originCode: "NZNE", destinationCode: "NZCI", aircraft: "HondaJet Elite", capacity: 5, price: 280, date: day, depart: "10:00", durationMinutes: 130 }));
    });
    [wednesday, saturday].forEach((day, i) => {
      rows.push(makeSchedule({ flightNumber: `DF110`, originCode: "NZCI", destinationCode: "NZNE", aircraft: "HondaJet Elite", capacity: 5, price: 280, date: day, depart: "11:00", durationMinutes: 150 }));
    });

    // Lake Tekapo
    rows.push(makeSchedule({ flightNumber: `DF111`, originCode: "NZNE", destinationCode: "NZTL", aircraft: "HondaJet Elite", capacity: 5, price: 220, date: monday, depart: "13:00", durationMinutes: 95 }));
    rows.push(makeSchedule({ flightNumber: `DF112`, originCode: "NZTL", destinationCode: "NZNE", aircraft: "HondaJet Elite", capacity: 5, price: 240, date: tuesday, depart: "12:00", durationMinutes: 110 }));
  }

  return rows;
}

async function main() {
  await mongoose.connect(MONGODB_URI, { dbName: "airline_a2" });
  await Booking.deleteMany({});
  await Schedule.deleteMany({});
  const rows = generateSchedules(12);
  await Schedule.insertMany(rows);
  console.log(`Inserted ${rows.length} scheduled flights.`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

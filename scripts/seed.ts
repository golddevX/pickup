import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { syncSessionFinance } from "@/lib/business";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import { Venue } from "@/models/Venue";
import { t } from "@/lib/i18n";

dotenv.config({ path: ".env.local" });
dotenv.config();

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date;
}

async function main() {
  await connectToDatabase();

  await Promise.all([
    User.deleteMany({}),
    Venue.deleteMany({}),
    Session.deleteMany({}),
    Registration.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash(process.env.MANAGER_PASSWORD ?? "pickup123", 10);
  const manager = await User.create({
    name: "Quản lý Pickup",
    email: process.env.MANAGER_EMAIL ?? "manager@pickup.local",
    passwordHash,
    role: "manager"
  });

  const venues = await Venue.insertMany([
    {
      name: "CLB Cầu Lông Sài Gòn",
      address: "12 Nguyễn Văn Hưởng, Thảo Điền, Thành phố Hồ Chí Minh",
      sportType: "Badminton",
      defaultPrice: 480000
    },
    {
      name: "Sân Quận 7 Arena",
      address: "88 Nguyễn Thị Thập, Quận 7, Thành phố Hồ Chí Minh",
      sportType: "Football",
      defaultPrice: 900000
    },
    {
      name: "Sân Riverside",
      address: "5 Tôn Đức Thắng, Quận 1, Thành phố Hồ Chí Minh",
      sportType: "Basketball",
      defaultPrice: 650000
    }
  ]);

  const sessions = await Session.insertMany([
    {
      title: "Cầu lông tối thứ Ba",
      sportType: "Badminton",
      date: addDays(2),
      startTime: "19:00",
      endTime: "21:00",
      venueId: venues[0]._id,
      venueSnapshot: { name: venues[0].name, address: venues[0].address },
      maxPlayers: 8,
      courtFee: 480000,
      status: "open",
      notes: "Mang vợt cá nhân. Tiền cầu đã tính trong tiền sân.",
      createdBy: manager._id
    },
    {
      title: "Bóng đá 5v5 Chủ nhật",
      sportType: "Football",
      date: addDays(5),
      startTime: "17:30",
      endTime: "19:00",
      venueId: venues[1]._id,
      venueSnapshot: { name: venues[1].name, address: venues[1].address },
      maxPlayers: 10,
      courtFee: 900000,
      status: "open",
      notes: "Chia đội trực tiếp tại sân.",
      createdBy: manager._id
    },
    {
      title: "Bóng rổ tối thứ Sáu",
      sportType: "Basketball",
      date: addDays(4),
      startTime: "20:00",
      endTime: "22:00",
      venueId: venues[2]._id,
      venueSnapshot: { name: venues[2].name, address: venues[2].address },
      maxPlayers: 6,
      courtFee: 650000,
      status: "open",
      notes: "Chơi nửa sân, sáu người đầu tiên được xác nhận.",
      createdBy: manager._id
    }
  ]);

  await Registration.insertMany([
    { sessionId: sessions[0]._id, playerName: "Minh Tran", playerPhone: "0901000001", status: "confirmed", paymentStatus: "paid" },
    { sessionId: sessions[0]._id, playerName: "Linh Pham", playerPhone: "0901000002", status: "confirmed", paymentStatus: "unpaid" },
    { sessionId: sessions[0]._id, playerName: "Bao Nguyen", playerPhone: "0901000003", status: "confirmed", paymentStatus: "unpaid" },
    { sessionId: sessions[1]._id, playerName: "An Le", playerPhone: "0902000001", status: "confirmed", paymentStatus: "unpaid" },
    { sessionId: sessions[1]._id, playerName: "Khoa Vu", playerPhone: "0902000002", status: "confirmed", paymentStatus: "paid" },
    { sessionId: sessions[2]._id, playerName: "Duc Ho", playerPhone: "0903000001", status: "confirmed", paymentStatus: "unpaid" },
    { sessionId: sessions[2]._id, playerName: "Mai Do", playerPhone: "0903000002", status: "waiting", paymentStatus: "unpaid" }
  ]);

  await Promise.all(sessions.map((session) => syncSessionFinance(String(session._id))));

  console.log(t("seed.complete"));
  console.log(`${t("seed.managerEmail")}: ${process.env.MANAGER_EMAIL ?? "manager@pickup.local"}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });

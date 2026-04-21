import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { syncPickupFinance, syncSessionFinance } from "@/lib/business";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import { Venue } from "@/models/Venue";
import { t } from "@/lib/i18n";
import { HostProfile } from "@/models/HostProfile";
import { Pickup } from "@/models/Pickup";
import { Follow } from "@/models/Follow";

dotenv.config({ path: ".env.local" });
dotenv.config();

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date;
}

async function main() {
  const db = await connectToDatabase();

  // Full reset is intentional for seed: it removes stale indexes as well as data.
  await db.connection.dropDatabase();

  const passwordHash = await bcrypt.hash(process.env.MANAGER_PASSWORD ?? "pickup123", 10);
  const manager = await User.create({
    name: "Quản lý Pickup",
    email: process.env.MANAGER_EMAIL ?? "manager@pickup.local",
    passwordHash,
    role: "host"
  });

  const secondUser = await User.create({
    name: "Saigon Weekend Club",
    email: "weekend@pickup.local",
    passwordHash,
    role: "host"
  });

  const venues = await Venue.insertMany([
    {
      name: "CLB Cầu Lông Sài Gòn",
      address: "12 Nguyễn Văn Hưởng, Thảo Điền, Thành phố Hồ Chí Minh",
      area: "Thảo Điền",
      sportType: "Badminton",
      sportTypes: ["Badminton"],
      amenities: ["Bãi xe", "Phòng thay đồ", "Nước uống"],
      images: ["https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80"],
      defaultPrice: 480000
    },
    {
      name: "Sân Quận 7 Arena",
      address: "88 Nguyễn Thị Thập, Quận 7, Thành phố Hồ Chí Minh",
      area: "Quận 7",
      sportType: "Football",
      sportTypes: ["Football"],
      amenities: ["Đèn sân", "Căng tin", "Bãi xe"],
      images: ["https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1200&q=80"],
      defaultPrice: 900000
    },
    {
      name: "Sân Riverside",
      address: "5 Tôn Đức Thắng, Quận 1, Thành phố Hồ Chí Minh",
      area: "Quận 1",
      sportType: "Basketball",
      sportTypes: ["Basketball"],
      amenities: ["Sàn trong nhà", "Tủ đồ", "Máy lạnh"],
      images: ["https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80"],
      defaultPrice: 650000
    }
  ]);

  const hosts = await HostProfile.insertMany([
    {
      userId: manager._id,
      displayName: "Pickup Thảo Điền",
      avatar: "",
      bio: "Nhóm pickup thân thiện, ưu tiên đúng giờ, chia tiền rõ ràng và trình độ cân bằng.",
      sportTypes: ["Badminton", "Basketball"],
      areas: ["Thảo Điền", "Quận 1"],
      favoriteVenueIds: [venues[0]._id, venues[2]._id],
      isVerified: true
    },
    {
      userId: secondUser._id,
      displayName: "Saigon Weekend Club",
      avatar: "",
      bio: "Tổ chức các buổi bóng đá cuối tuần cho người chơi mới và bán chuyên.",
      sportTypes: ["Football"],
      areas: ["Quận 7"],
      favoriteVenueIds: [venues[1]._id],
      isVerified: true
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

  const pickups = await Pickup.insertMany([
    {
      title: "Cầu lông Thảo Điền",
      hostId: hosts[0]._id,
      sportType: "Badminton",
      venueId: venues[0]._id,
      venueSnapshot: { name: venues[0].name, address: venues[0].address },
      date: addDays(2),
      startTime: "19:00",
      endTime: "21:00",
      registrationDeadline: addDays(2),
      maxPlayers: 8,
      minPlayers: 4,
      courtFee: 480000,
      extraFee: 40000,
      pricingRule: "split_evenly",
      roundingRule: "ceil_1000",
      allowWaitingList: true,
      status: "open",
      notes: "Có trình độ trung bình khá. Tiền cầu đã bao gồm trong extra fee."
    },
    {
      title: "Bóng đá 5v5 Chủ nhật",
      hostId: hosts[1]._id,
      sportType: "Football",
      venueId: venues[1]._id,
      venueSnapshot: { name: venues[1].name, address: venues[1].address },
      date: addDays(5),
      startTime: "17:30",
      endTime: "19:00",
      registrationDeadline: addDays(4),
      maxPlayers: 10,
      minPlayers: 8,
      courtFee: 900000,
      extraFee: 0,
      pricingRule: "split_evenly",
      roundingRule: "ceil_1000",
      allowWaitingList: true,
      status: "open",
      notes: "Chia đội tại sân, áo bib được chuẩn bị sẵn."
    },
    {
      title: "Friday Hoops",
      hostId: hosts[0]._id,
      sportType: "Basketball",
      venueId: venues[2]._id,
      venueSnapshot: { name: venues[2].name, address: venues[2].address },
      date: addDays(4),
      startTime: "20:00",
      endTime: "22:00",
      registrationDeadline: addDays(3),
      maxPlayers: 6,
      minPlayers: 4,
      courtFee: 650000,
      extraFee: 30000,
      pricingRule: "split_evenly",
      roundingRule: "ceil_1000",
      allowWaitingList: true,
      status: "open",
      notes: "Nửa sân, ưu tiên người đã đăng ký trước."
    }
  ]);

  await Registration.insertMany([
    { pickupId: pickups[0]._id, playerName: "Minh Trần", playerPhone: "0911000001", status: "confirmed", paymentStatus: "paid", paymentMethod: "bank_transfer" },
    { pickupId: pickups[0]._id, playerName: "Linh Phạm", playerPhone: "0911000002", status: "confirmed", paymentStatus: "unpaid", paymentMethod: "cash" },
    { pickupId: pickups[0]._id, playerName: "Bảo Nguyễn", playerPhone: "0911000003", status: "confirmed", paymentStatus: "unpaid", paymentMethod: "cash" },
    { pickupId: pickups[1]._id, playerName: "An Lê", playerPhone: "0912000001", status: "confirmed", paymentStatus: "paid", paymentMethod: "cash" },
    { pickupId: pickups[1]._id, playerName: "Khoa Vũ", playerPhone: "0912000002", status: "confirmed", paymentStatus: "unpaid", paymentMethod: "cash" },
    { pickupId: pickups[2]._id, playerName: "Đức Hồ", playerPhone: "0913000001", status: "confirmed", paymentStatus: "unpaid", paymentMethod: "bank_transfer" },
    { pickupId: pickups[2]._id, playerName: "Mai Đỗ", playerPhone: "0913000002", status: "waiting", paymentStatus: "unpaid", paymentMethod: "cash" }
  ]);

  await Promise.all(sessions.map((session) => syncSessionFinance(String(session._id))));
  await Promise.all(pickups.map((pickup) => syncPickupFinance(String(pickup._id))));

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

import connectDB from "./config/db.js";
import Record from "./models/Record.js";
import { User } from "./models/User.js";

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Record.deleteMany({})]);

  const users = await User.create([
    {
      name: "Admin User",
      email: "admin@finance.local",
      password: "Admin@123",
      role: "admin",
      status: "active",
    },
    {
      name: "Analyst User",
      email: "analyst@finance.local",
      password: "Analyst@123",
      role: "analyst",
      status: "active",
    },
    {
      name: "Viewer User",
      email: "viewer@finance.local",
      password: "Viewer@123",
      role: "viewer",
      status: "active",
    },
  ]);

  await Record.insertMany([
    {
      amount: 5000,
      type: "income",
      category: "Salary",
      date: new Date("2026-03-25"),
      notes: "Monthly salary",
      createdBy: users[1]._id,
    },
    {
      amount: 1200,
      type: "expense",
      category: "Rent",
      date: new Date("2026-03-27"),
      notes: "House rent",
      createdBy: users[1]._id,
    },
    {
      amount: 300,
      type: "expense",
      category: "Groceries",
      date: new Date("2026-03-29"),
      notes: "Weekly groceries",
      createdBy: users[2]._id,
    },
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed completed. Test users:");
  users.forEach((u) => {
    // eslint-disable-next-line no-console
    console.log(`${u.role}: ${u.email} (id: ${u._id})`);
  });
  // eslint-disable-next-line no-console
  console.log("Default passwords: Admin@123, Analyst@123, Viewer@123");

  process.exit(0);
};

seed();

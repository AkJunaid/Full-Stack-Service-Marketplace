import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  // Admin
  await prisma.user.create({
    data: { name: "Admin User", email: "admin@servify.com", password, phone: "+1-555-0001", role: "ADMIN" },
  });

  // Vendors
  const vendor1 = await prisma.user.create({
    data: { name: "Alice Home Services", email: "alice@servify.com", password, phone: "+1-555-1001", role: "VENDOR" },
  });
  const vendor2 = await prisma.user.create({
    data: { name: "Bob's Tech Solutions", email: "bob@servify.com", password, phone: "+1-555-1002", role: "VENDOR" },
  });
  const vendor3 = await prisma.user.create({
    data: { name: "Creative Minds Studio", email: "carol@servify.com", password, phone: "+1-555-1003", role: "VENDOR" },
  });

  // Regular users
  await prisma.user.create({ data: { name: "John Customer", email: "john@example.com", password, phone: "+1-555-2001", role: "USER" } });
  await prisma.user.create({ data: { name: "Jane Customer", email: "jane@example.com", password, phone: "+1-555-2002", role: "USER" } });

  // Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Home Cleaning", slug: "home-cleaning", description: "Professional cleaning services" } }),
    prisma.category.create({ data: { name: "Plumbing", slug: "plumbing", description: "Expert plumbing repair and installation" } }),
    prisma.category.create({ data: { name: "Electrical", slug: "electrical", description: "Licensed electricians" } }),
    prisma.category.create({ data: { name: "Painting", slug: "painting", description: "Interior and exterior painting" } }),
    prisma.category.create({ data: { name: "Web Development", slug: "web-development", description: "Custom website development" } }),
    prisma.category.create({ data: { name: "Graphic Design", slug: "graphic-design", description: "Professional graphic design" } }),
    prisma.category.create({ data: { name: "Tutoring", slug: "tutoring", description: "Expert tutoring in various subjects" } }),
    prisma.category.create({ data: { name: "Moving & Transport", slug: "moving-transport", description: "Reliable moving services" } }),
  ]);

  // Services
  await Promise.all([
    prisma.service.create({ data: { name: "Deep Home Cleaning", description: "Complete deep cleaning using eco-friendly products.", price: 89.99, duration: 120, vendorId: vendor1.id, categoryId: categories[0].id } }),
    prisma.service.create({ data: { name: "Kitchen Deep Clean", description: "Thorough cleaning of kitchen including appliances.", price: 59.99, duration: 90, vendorId: vendor1.id, categoryId: categories[0].id } }),
    prisma.service.create({ data: { name: "Bathroom Sanitization", description: "Complete bathroom cleaning with premium disinfectants.", price: 39.99, duration: 60, vendorId: vendor1.id, categoryId: categories[0].id } }),
    prisma.service.create({ data: { name: "Leaky Faucet Repair", description: "Fix leaking faucets and pipes.", price: 49.99, duration: 45, vendorId: vendor1.id, categoryId: categories[1].id } }),
    prisma.service.create({ data: { name: "Toilet Installation", description: "Professional toilet installation.", price: 99.99, duration: 90, vendorId: vendor1.id, categoryId: categories[1].id } }),
    prisma.service.create({ data: { name: "Website Development", description: "Custom website with modern tech stack.", price: 249.99, duration: null, vendorId: vendor2.id, categoryId: categories[4].id } }),
    prisma.service.create({ data: { name: "Electrical Wiring Repair", description: "Safe electrical wiring repair.", price: 79.99, duration: 60, vendorId: vendor2.id, categoryId: categories[2].id } }),
    prisma.service.create({ data: { name: "Light Fixture Installation", description: "Install new light fixtures.", price: 44.99, duration: 45, vendorId: vendor2.id, categoryId: categories[2].id } }),
    prisma.service.create({ data: { name: "Math Tutoring", description: "Expert math tutoring for students.", price: 34.99, duration: 60, vendorId: vendor2.id, categoryId: categories[6].id } }),
    prisma.service.create({ data: { name: "Logo Design", description: "Professional logo design with 3 concepts.", price: 149.99, duration: null, vendorId: vendor3.id, categoryId: categories[5].id } }),
    prisma.service.create({ data: { name: "Interior Painting", description: "Professional interior painting.", price: 199.99, duration: 240, vendorId: vendor3.id, categoryId: categories[3].id } }),
    prisma.service.create({ data: { name: "Brand Identity Package", description: "Complete brand identity package.", price: 399.99, duration: null, vendorId: vendor3.id, categoryId: categories[5].id } }),
    prisma.service.create({ data: { name: "Moving Assistance", description: "Full-service moving assistance.", price: 149.99, duration: 180, vendorId: vendor3.id, categoryId: categories[7].id } }),
  ]);

  console.log("✅ Database seeded successfully!");
  console.log("\n📋 Login Credentials:");
  console.log("   Admin:  admin@servify.com / password123");
  console.log("   Vendor: alice@servify.com / password123");
  console.log("   Vendor: bob@servify.com / password123");
  console.log("   Vendor: carol@servify.com / password123");
  console.log("   User:   john@example.com / password123");
  console.log("   User:   jane@example.com / password123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

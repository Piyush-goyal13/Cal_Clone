import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const user = await prisma.user.upsert({
    where: { email: "demo@calclone.dev" },
    update: {},
    create: {
      email: "demo@calclone.dev",
      name: "Demo User",
      username: "demo",
      timezone: "Asia/Kolkata",
    },
  });

  // Default working-hours schedule
  const schedule = await prisma.schedule.upsert({
    where: { id: `${user.id}-default` },
    update: {},
    create: {
      id: `${user.id}-default`,
      userId: user.id,
      name: "Working Hours",
      timezone: "Asia/Kolkata",
      isDefault: true,
    },
  });

  // Mon-Fri 9:00-17:00
  await prisma.availability.deleteMany({ where: { scheduleId: schedule.id } });
  await prisma.availability.createMany({
    data: [1, 2, 3, 4, 5].map((dow) => ({
      scheduleId: schedule.id,
      dayOfWeek: dow,
      startTime: "09:00",
      endTime: "17:00",
    })),
  });

  // Event types
  const eventTypes = [
    {
      title: "15 Minute Meeting",
      description: "A quick sync to chat about anything.",
      slug: "15min",
      duration: 15,
      color: "#0f172a",
    },
    {
      title: "30 Minute Meeting",
      description: "A deeper conversation about your project.",
      slug: "30min",
      duration: 30,
      color: "#2563eb",
    },
    {
      title: "Product Demo",
      description: "See the product in action, ask questions.",
      slug: "demo",
      duration: 45,
      color: "#16a34a",
    },
  ];

  for (const et of eventTypes) {
    await prisma.eventType.upsert({
      where: { slug: et.slug },
      update: {},
      create: { ...et, userId: user.id },
    });
  }

  // A couple of sample bookings
  const thirtyMin = await prisma.eventType.findUnique({ where: { slug: "30min" } });
  if (thirtyMin) {
    const now = new Date();
    const upcoming = new Date(now);
    upcoming.setDate(upcoming.getDate() + 2);
    upcoming.setHours(10, 0, 0, 0);

    const past = new Date(now);
    past.setDate(past.getDate() - 5);
    past.setHours(14, 0, 0, 0);

    await prisma.booking.deleteMany({ where: { eventTypeId: thirtyMin.id } });
    await prisma.booking.createMany({
      data: [
        {
          eventTypeId: thirtyMin.id,
          name: "Alice Johnson",
          email: "alice@example.com",
          notes: "Looking forward to chatting!",
          startTime: upcoming,
          endTime: new Date(upcoming.getTime() + 30 * 60 * 1000),
          timezone: "Asia/Kolkata",
        },
        {
          eventTypeId: thirtyMin.id,
          name: "Bob Smith",
          email: "bob@example.com",
          startTime: past,
          endTime: new Date(past.getTime() + 30 * 60 * 1000),
          timezone: "Asia/Kolkata",
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log(`Default user: ${user.email} (username: ${user.username})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

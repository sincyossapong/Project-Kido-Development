import { PrismaClient } from "@prisma/client";
import { ensureDefaultFamilyAndCurriculum } from "../src/modules/family/service";
import { initializeChildKnowledgeProgress } from "../src/modules/knowledge/service";

const prisma = new PrismaClient();

async function main() {
  const family = await ensureDefaultFamilyAndCurriculum(prisma);

  const existingChildren = await prisma.child.count({
    where: { familyId: family.id },
  });

  if (existingChildren > 0) {
    console.log("Seed skipped: family already has children.");
    return;
  }

  const subjects = await prisma.knowledgeSubject.findMany();
  const bySlug = new Map(subjects.map((s) => [s.slug, s]));
  const math = bySlug.get("math")!;
  const science = bySlug.get("science")!;
  const english = bySlug.get("english")!;
  const life = bySlug.get("life-skills")!;

  // Create two Grade 1–6 sample children so both younger & upper-elementary journeys are visible
  const mia = await prisma.child.create({
    data: {
      familyId: family.id,
      name: "Mia",
      grade: 2,
      avatarKey: "fox",
      tokenBalance: 65,
    },
  });
  await initializeChildKnowledgeProgress(mia.id, mia.grade, prisma);
  // Give Mia partial XP toward Level 3 Math & Level 2 English
  await prisma.childKnowledgeProgress.update({
    where: { childId_subjectId: { childId: mia.id, subjectId: math.id } },
    data: { currentLevel: 2, currentXp: 190 },
  });
  await prisma.childKnowledgeProgress.update({
    where: { childId_subjectId: { childId: mia.id, subjectId: english.id } },
    data: { currentLevel: 2, currentXp: 145 },
  });

  const leo = await prisma.child.create({
    data: {
      familyId: family.id,
      name: "Leo",
      grade: 5,
      avatarKey: "dino",
      tokenBalance: 120,
    },
  });
  await initializeChildKnowledgeProgress(leo.id, leo.grade, prisma);
  await prisma.childKnowledgeProgress.update({
    where: { childId_subjectId: { childId: leo.id, subjectId: math.id } },
    data: { currentLevel: 5, currentXp: 820 },
  });
  await prisma.childKnowledgeProgress.update({
    where: { childId_subjectId: { childId: leo.id, subjectId: science.id } },
    data: { currentLevel: 5, currentXp: 760 },
  });

  // Seed initial ledger records matching balances
  await prisma.tokenTransaction.createMany({
    data: [
      {
        childId: mia.id,
        amount: 65,
        balanceAfter: 65,
        reasonType: "ACTIVITY_REWARD",
        note: "Welcome starter tokens from completed practice",
      },
      {
        childId: leo.id,
        amount: 120,
        balanceAfter: 120,
        reasonType: "ACTIVITY_REWARD",
        note: "Welcome starter tokens from completed practice",
      },
    ],
  });

  // Seed sample Exam, Homework, and Challenge tasks
  const tomorrow = new Date(Date.now() + 1000 * 60 * 60 * 24);
  const inThreeDays = new Date(Date.now() + 1000 * 60 * 60 * 72);

  await prisma.activity.createMany({
    data: [
      {
        familyId: family.id,
        childId: mia.id,
        type: "HOMEWORK",
        title: "2-Digit Addition Worksheet (10 problems)",
        description: "Show your regrouping steps neatly on paper.",
        subjectId: math.id,
        tokenReward: 20,
        xpReward: 70,
        status: "ASSIGNED",
        dueDate: tomorrow,
      },
      {
        familyId: family.id,
        childId: mia.id,
        type: "CHALLENGE",
        title: "Read 15 Minutes Before Bed",
        description: "Pick any storybook and retell your favorite part.",
        subjectId: english.id,
        tokenReward: 25,
        xpReward: 50,
        status: "SUBMITTED",
        submissionNote: "I read two chapters of Magic Tree House!",
        submittedAt: new Date(Date.now() - 1000 * 60 * 45),
      },
      {
        familyId: family.id,
        childId: mia.id,
        type: "EXAM",
        title: "Unit 2 Spelling & Sentences Quiz",
        description: "Practice all 12 vocabulary words with Mom or Dad.",
        subjectId: english.id,
        tokenReward: 40,
        xpReward: 85,
        status: "ASSIGNED",
        dueDate: inThreeDays,
      },
      {
        familyId: family.id,
        childId: leo.id,
        type: "EXAM",
        title: "Geometry: Area & Perimeter Mini-Exam",
        description: "Complete the 15-question practice exam without hints.",
        subjectId: math.id,
        tokenReward: 50,
        xpReward: 100,
        status: "ASSIGNED",
        dueDate: tomorrow,
      },
      {
        familyId: family.id,
        childId: leo.id,
        type: "HOMEWORK",
        title: "Water Cycle Diagram & Summary",
        description: "Label evaporation, condensation, and precipitation.",
        subjectId: science.id,
        tokenReward: 25,
        xpReward: 55,
        status: "ASSIGNED",
        dueDate: inThreeDays,
      },
      {
        familyId: family.id,
        childId: leo.id,
        type: "CHALLENGE",
        title: "No-Reminder Study Desk Tidy",
        description: "Organize desk and pack school bag 3 days in a row.",
        subjectId: life.id,
        tokenReward: 30,
        xpReward: 60,
        status: "APPROVED",
        submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
        approvedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
      },
    ],
  });

  // Seed rewards set up by Parent in advance
  const iceCream = await prisma.reward.create({
    data: {
      familyId: family.id,
      title: "Ice Cream Cone Treat",
      description: "Pick your favorite scoop after weekend lunch.",
      icon: "icecream",
      tokenCost: 40,
      stock: null,
      isActive: true,
    },
  });

  await prisma.reward.createMany({
    data: [
      {
        familyId: family.id,
        title: "30 Min Extra Game Time",
        description: "Bonus tablet or Nintendo Switch session on the weekend.",
        icon: "game",
        tokenCost: 50,
        stock: null,
        isActive: true,
      },
      {
        familyId: family.id,
        title: "Pick Friday Family Movie",
        description: "You choose the movie and popcorn flavor for movie night.",
        icon: "movie",
        tokenCost: 60,
        stock: 2,
        isActive: true,
      },
      {
        familyId: family.id,
        title: "New Comic or Storybook",
        description: "Choose a new book up to $12 at the bookstore.",
        icon: "book",
        tokenCost: 110,
        stock: null,
        isActive: true,
      },
      {
        familyId: family.id,
        title: "Weekend Park & Bike Trip",
        description: "Special Saturday morning adventure at the big park.",
        icon: "park",
        tokenCost: 150,
        stock: 1,
        isActive: true,
      },
    ],
  });

  // Seed 1 pending reward exchange so Parent Approvals inbox shows the live workflow immediately
  await prisma.rewardRedemption.create({
    data: {
      familyId: family.id,
      childId: leo.id,
      rewardId: iceCream.id,
      rewardTitleSnapshot: iceCream.title,
      rewardIconSnapshot: iceCream.icon,
      tokenCostSnapshot: iceCream.tokenCost,
      status: "PENDING",
      requestedAt: new Date(Date.now() - 1000 * 60 * 20),
    },
  });

  console.log("Seeded Project Kido demo family (PIN: 1234), Grade 1–6 curriculum, Mia & Leo, tasks, and rewards.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

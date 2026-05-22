import { PrismaClient, Role, TaskStatus, TaskPriority, ProjectStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@taskflow.io" },
    update: {},
    create: {
      email: "admin@taskflow.io",
      name: "Admin User",
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: "alice@taskflow.io" },
    update: {},
    create: {
      email: "alice@taskflow.io",
      name: "Alice Johnson",
      password: passwordHash,
      role: Role.MANAGER,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@taskflow.io" },
    update: {},
    create: {
      email: "bob@taskflow.io",
      name: "Bob Smith",
      password: passwordHash,
      role: Role.MEMBER,
    },
  });

  const project1 = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "TaskFlow Platform",
      description: "Building the next-generation project management tool",
      status: ProjectStatus.ACTIVE,
      color: "#6366f1",
      ownerId: admin.id,
    },
  });

  const project2 = await prisma.project.upsert({
    where: { id: "seed-project-2" },
    update: {},
    create: {
      id: "seed-project-2",
      name: "Marketing Website",
      description: "Redesign the company marketing website",
      status: ProjectStatus.ACTIVE,
      color: "#f59e0b",
      ownerId: alice.id,
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: project1.id, userId: admin.id, role: Role.ADMIN },
      { projectId: project1.id, userId: alice.id, role: Role.MANAGER },
      { projectId: project1.id, userId: bob.id, role: Role.MEMBER },
      { projectId: project2.id, userId: alice.id, role: Role.ADMIN },
      { projectId: project2.id, userId: bob.id, role: Role.MEMBER },
    ],
    skipDuplicates: true,
  });

  const bugLabel = await prisma.label.upsert({
    where: { name_projectId: { name: "Bug", projectId: project1.id } },
    update: {},
    create: { name: "Bug", color: "#ef4444", projectId: project1.id },
  });

  const featureLabel = await prisma.label.upsert({
    where: { name_projectId: { name: "Feature", projectId: project1.id } },
    update: {},
    create: { name: "Feature", color: "#22c55e", projectId: project1.id },
  });

  await prisma.label.upsert({
    where: { name_projectId: { name: "Enhancement", projectId: project1.id } },
    update: {},
    create: { name: "Enhancement", color: "#3b82f6", projectId: project1.id },
  });

  const tasks = [
    { title: "Set up CI/CD pipeline", status: TaskStatus.DONE, priority: TaskPriority.HIGH, assigneeId: admin.id, order: 0 },
    { title: "Design database schema", status: TaskStatus.DONE, priority: TaskPriority.CRITICAL, assigneeId: alice.id, order: 1 },
    { title: "Implement user authentication", status: TaskStatus.IN_REVIEW, priority: TaskPriority.CRITICAL, assigneeId: bob.id, order: 2 },
    { title: "Build REST API endpoints", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, assigneeId: alice.id, order: 3 },
    { title: "Create Kanban board UI", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, assigneeId: bob.id, order: 4 },
    { title: "Add real-time notifications", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, assigneeId: null, order: 5 },
    { title: "Write integration tests", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, assigneeId: null, order: 6 },
    { title: "Set up monitoring and logging", status: TaskStatus.BACKLOG, priority: TaskPriority.LOW, assigneeId: null, order: 7 },
    { title: "Performance optimization", status: TaskStatus.BACKLOG, priority: TaskPriority.LOW, assigneeId: null, order: 8 },
    { title: "Mobile responsive design", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, assigneeId: bob.id, order: 9 },
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: {
        ...task,
        description: `Work on: ${task.title}`,
        projectId: project1.id,
        reporterId: admin.id,
      },
    });
  }

  const task1 = await prisma.task.findFirst({ where: { title: "Implement user authentication" } });
  if (task1) {
    await prisma.taskLabel.createMany({
      data: [
        { taskId: task1.id, labelId: featureLabel.id },
      ],
      skipDuplicates: true,
    });

    await prisma.comment.createMany({
      data: [
        { content: "Should we use JWT or session-based auth?", taskId: task1.id, userId: alice.id },
        { content: "Let's go with JWT + refresh tokens for the API.", taskId: task1.id, userId: admin.id },
        { content: "Implemented JWT auth with bcrypt hashing. PR is up for review.", taskId: task1.id, userId: bob.id },
      ],
    });
  }

  const task2 = await prisma.task.findFirst({ where: { title: "Build REST API endpoints" } });
  if (task2) {
    await prisma.taskLabel.createMany({
      data: [
        { taskId: task2.id, labelId: featureLabel.id },
        { taskId: task2.id, labelId: bugLabel.id },
      ],
      skipDuplicates: true,
    });
  }

  console.log("Seed completed successfully!");
  console.log(`Created ${tasks.length} tasks, 3 users, 2 projects`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

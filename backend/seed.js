// This script fills the database with sample data so the app doesn't look
// empty on first run. Run it once with: npm run seed
// It clears the existing collections first, then inserts fresh demo data.

const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");

const User = require("./models/User");
const Project = require("./models/Project");
const Material = require("./models/Material");
const Task = require("./models/Task");
const Report = require("./models/Report");

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // 1. Clear old data so re-running this script doesn't create duplicates
    await Promise.all([
      User.deleteMany(),
      Project.deleteMany(),
      Material.deleteMany(),
      Task.deleteMany(),
      Report.deleteMany(),
    ]);
    console.log("Old data cleared");

    // 2. Create Users (Admin, Managers, Workers)
    // Same password for all demo accounts, hashed once and reused
    const passwordHash = await bcrypt.hash("password123", 10);

    const admin = await User.create({
      name: "Arjun Mehta",
      email: "admin@buildflow.com",
      password: passwordHash,
      role: "admin",
      phone: "9876500001",
    });

    const manager1 = await User.create({
      name: "Rakesh Kumar",
      email: "manager1@buildflow.com",
      password: passwordHash,
      role: "manager",
      phone: "9876500002",
    });

    const manager2 = await User.create({
      name: "Sunita Rao",
      email: "manager2@buildflow.com",
      password: passwordHash,
      role: "manager",
      phone: "9876500003",
    });

    const worker1 = await User.create({
      name: "Ramesh Yadav",
      email: "worker1@buildflow.com",
      password: passwordHash,
      role: "worker",
      phone: "9876500004",
      skill: "Mason",
    });

    const worker2 = await User.create({
      name: "Suresh Nair",
      email: "worker2@buildflow.com",
      password: passwordHash,
      role: "worker",
      phone: "9876500005",
      skill: "Electrician",
    });

    const worker3 = await User.create({
      name: "Vikram Singh",
      email: "worker3@buildflow.com",
      password: passwordHash,
      role: "worker",
      phone: "9876500006",
      skill: "Carpenter",
    });

    const worker4 = await User.create({
      name: "Ajay Prasad",
      email: "worker4@buildflow.com",
      password: passwordHash,
      role: "worker",
      phone: "9876500007",
      skill: "Plumber",
    });

    console.log("Users created");

    // 3. Create Projects
    const project1 = await Project.create({
      projectName: "Green Valley Apartments",
      location: "Coimbatore, Tamil Nadu",
      description: "A 4-block residential apartment complex with 120 units",
      budget: 5000000,
      expenseUsed: 850000,
      startDate: "2026-01-10",
      endDate: "2026-12-20",
      status: "in-progress",
      manager: manager1._id,
    });

    const project2 = await Project.create({
      projectName: "Silver Oak Villas",
      location: "Karur, Tamil Nadu",
      description: "Gated community of 20 independent villas",
      budget: 3200000,
      expenseUsed: 3200000,
      startDate: "2025-06-01",
      endDate: "2026-05-30",
      status: "completed",
      manager: manager2._id,
    });

    const project3 = await Project.create({
      projectName: "Riverside Commercial Complex",
      location: "Erode, Tamil Nadu",
      description: "3-storey commercial complex with shops and offices",
      budget: 7500000,
      expenseUsed: 200000,
      startDate: "2026-05-01",
      endDate: "2027-04-30",
      status: "not-started",
      manager: manager1._id,
    });

    console.log("Projects created");

    // 4. Assign workers to projects
    worker1.assignedProject = project1._id;
    worker2.assignedProject = project1._id;
    worker3.assignedProject = project2._id;
    worker4.assignedProject = project1._id;
    await Promise.all([worker1.save(), worker2.save(), worker3.save(), worker4.save()]);

    // 5. Create Materials (some approved, one pending to show the approval workflow)
    await Material.create([
      {
        materialName: "Cement (UltraTech)",
        category: "Cement",
        quantity: 500,
        unit: "bags",
        cost: 175000,
        supplier: "Sri Balaji Traders",
        project: project1._id,
        requestedBy: manager1._id,
        approvalStatus: "approved",
      },
      {
        materialName: "TMT Steel Bars",
        category: "Steel",
        quantity: 8,
        unit: "tons",
        cost: 420000,
        supplier: "Tata Steel Dealer",
        project: project1._id,
        requestedBy: manager1._id,
        approvalStatus: "approved",
      },
      {
        materialName: "River Sand",
        category: "Sand",
        quantity: 20,
        unit: "tons",
        cost: 60000,
        supplier: "Kaveri Sand Suppliers",
        project: project2._id,
        requestedBy: manager2._id,
        approvalStatus: "approved",
      },
      {
        materialName: "Bricks (Red Clay)",
        category: "Bricks",
        quantity: 10000,
        unit: "pcs",
        cost: 90000,
        supplier: "Local Brick Kiln",
        project: project1._id,
        requestedBy: manager1._id,
        approvalStatus: "pending",
      },
    ]);

    console.log("Materials created");

    // 6. Create Tasks
    await Task.create([
      {
        title: "Pour foundation slab - Block A",
        description: "Complete slab casting for the ground floor of Block A",
        project: project1._id,
        assignedWorker: worker1._id,
        deadline: "2026-07-15",
        priority: "high",
        status: "in-progress",
      },
      {
        title: "Wire internal electrical conduits",
        description: "Run conduit wiring for Block A, floors 1 to 3",
        project: project1._id,
        assignedWorker: worker2._id,
        deadline: "2026-06-30",
        priority: "medium",
        status: "pending",
      },
      {
        title: "Install door frames",
        description: "Fit wooden door frames for all units in Block A",
        project: project1._id,
        assignedWorker: worker3._id,
        deadline: "2026-08-01",
        priority: "low",
        status: "pending",
      },
      {
        title: "Fix bathroom plumbing lines",
        description: "Install plumbing lines for Block A ground floor",
        project: project1._id,
        assignedWorker: worker4._id,
        deadline: "2026-06-20",
        priority: "high",
        status: "completed",
      },
      {
        title: "Final paint touch-up",
        description: "Touch up exterior paint before handover",
        project: project2._id,
        assignedWorker: worker3._id,
        deadline: "2026-05-25",
        priority: "medium",
        status: "completed",
      },
    ]);

    console.log("Tasks created");

    // 7. Create Daily Reports
    await Report.create([
      {
        project: project1._id,
        manager: manager1._id,
        completedWork: "Foundation slab 60% complete for Block A",
        pendingWork: "Remaining 40% of slab, curing time needed",
        issues: "Slight delay due to rain last week",
        expenseToday: 45000,
        reportDate: "2026-06-28",
      },
      {
        project: project1._id,
        manager: manager1._id,
        completedWork: "Electrical conduit wiring started on floor 1",
        pendingWork: "Floors 2 and 3 wiring",
        issues: "",
        expenseToday: 15000,
        reportDate: "2026-07-01",
      },
      {
        project: project2._id,
        manager: manager2._id,
        completedWork: "Final handover inspection completed, project closed",
        pendingWork: "",
        issues: "",
        expenseToday: 8000,
        reportDate: "2026-05-30",
      },
    ]);

    console.log("Reports created");

    console.log("\nSeed data inserted successfully!\n");
    console.log("Demo login credentials (password is the same for all): password123\n");
    console.log("Admin:    admin@buildflow.com");
    console.log("Manager:  manager1@buildflow.com  (Green Valley + Riverside)");
    console.log("Manager:  manager2@buildflow.com  (Silver Oak Villas)");
    console.log("Worker:   worker1@buildflow.com   (Mason)");
    console.log("Worker:   worker2@buildflow.com   (Electrician)");
    console.log("Worker:   worker3@buildflow.com   (Carpenter)");
    console.log("Worker:   worker4@buildflow.com   (Plumber)");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedData();

import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function getConnection() {
  const ssl = process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined;
  return mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mentorconnect",
    ssl,
  });
}

const PASSWORD_TEXT = "123456";

const admin = { name: "Admin", email: "admin@gmail.com" };

const students = [
  { name: "Keshav", email: "keshav@gmail.com" },
  { name: "Daksh", email: "daksh@gmail.com" },
  { name: "Milav", email: "milav@gmail.com" },
  { name: "Meet", email: "meet@gmail.com" },
  { name: "Dhairya", email: "dhairya@gmail.com" },
];

const ALL_SKILLS = [
  "JavaScript", "Python", "React", "Node.js", "Machine Learning", 
  "Data Science", "UI/UX Design", "Cloud Computing", "DevOps", 
  "Mobile Development", "Blockchain", "Cybersecurity", 
  "Project Management", "Product Management", "System Design",
  "Swift", "Kotlin", "Go", "Rust", "AWS", "Docker", "Figma", "WebRTC"
];

const mentors = [
  { name: "Aarav Sharma", email: "aarav@example.com", company: "Google", experience: 8, bio: "Senior SWE at Google. Love distributed systems and scaling.", skills: ["JavaScript", "Cloud Computing", "System Design"] },
  { name: "Priya Patel", email: "priya@example.com", company: "Microsoft", experience: 6, bio: "ML Engineer at Microsoft. Integrating AI into apps.", skills: ["Python", "Machine Learning", "Cloud Computing"] },
  { name: "Rohan Mehta", email: "rohan@example.com", company: "Amazon", experience: 10, bio: "DevOps specialist at Amazon. Let's talk AWS and CI/CD.", skills: ["DevOps", "AWS", "System Design"] },
  { name: "Sneha Iyer", email: "sneha@example.com", company: "Flipkart", experience: 5, bio: "Frontend enthusiast building scalable UIs for e-commerce.", skills: ["React", "JavaScript", "UI/UX Design"] },
  { name: "Vikram Singh", email: "vikram@example.com", company: "Razorpay", experience: 7, bio: "Fintech backend developer passionate about high availability.", skills: ["Node.js", "System Design", "Go"] },
  { name: "Ananya Desai", email: "ananya@example.com", company: "Meta", experience: 4, bio: "Data Scientist working on recommendation systems.", skills: ["Python", "Data Science", "Machine Learning"] },
  { name: "Karthik Nair", email: "karthik@example.com", company: "Infosys", experience: 12, bio: "Enterprise Cloud Architect. Mentoring on enterprise migration.", skills: ["Cloud Computing", "AWS", "Project Management"] },
  { name: "Meera Joshi", email: "meera@example.com", company: "Swiggy", experience: 3, bio: "Mobile App Developer. Kotlin and Swift advocate.", skills: ["Mobile Development", "Kotlin", "Swift"] },
  { name: "Arjun Reddy", email: "arjun@example.com", company: "Coinbase", experience: 5, bio: "Smart contract developer and DeFi enthusiast.", skills: ["Blockchain", "Cybersecurity", "Rust"] },
  { name: "Divya Krishnan", email: "divya@example.com", company: "Atlassian", experience: 9, bio: "Senior PM focusing on developer tools and roadmap strategy.", skills: ["Product Management", "Project Management"] },
  { name: "Neil Bose", email: "neil@example.com", company: "Netflix", experience: 8, bio: "Streaming video engineering. Optimizing for performance.", skills: ["Node.js", "System Design", "Cloud Computing"] },
  { name: "Kabir Sen", email: "kabir@example.com", company: "Spotify", experience: 6, bio: "Data engineer building pipelines for millions of events.", skills: ["Python", "Data Science", "AWS"] },
  { name: "Riya Kapoor", email: "riya@example.com", company: "Uber", experience: 7, bio: "Backend engineer for routing algorithms. Mentoring for interviews.", skills: ["Go", "System Design", "Cloud Computing"] },
  { name: "Zoya Ali", email: "zoya@example.com", company: "Airbnb", experience: 4, bio: "React/Next.js developer. I care about accessibility and UI.", skills: ["React", "JavaScript", "UI/UX Design"] },
  { name: "Rahul Verma", email: "rahul@example.com", company: "Stripe", experience: 5, bio: "Building secure payment APIs and financial ledgers.", skills: ["Go", "Node.js", "Cybersecurity"] },
  { name: "Aditi Rao", email: "aditi@example.com", company: "CrowdStrike", experience: 8, bio: "Security researcher and ethical hacker. Let's talk InfoSec.", skills: ["Cybersecurity", "Python", "Cloud Computing"] },
  { name: "Karan Johar", email: "karan@example.com", company: "Apple", experience: 6, bio: "iOS Developer working on core media frameworks.", skills: ["Swift", "Mobile Development", "System Design"] },
  { name: "Nikhil Gupta", email: "nikhil@example.com", company: "Google", experience: 4, bio: "Android developer on the Pixel team.", skills: ["Kotlin", "Mobile Development"] },
  { name: "Zara Khan", email: "zara@example.com", company: "Twitter", experience: 9, bio: "Distributed systems engineer. Obsessed with high throughput.", skills: ["Rust", "Go", "System Design"] },
  { name: "Ishaan M", email: "ishaan@example.com", company: "Vercel", experience: 3, bio: "Developer Advocate and Next.js contributor.", skills: ["React", "JavaScript", "Node.js"] },
  { name: "Maya S", email: "maya@example.com", company: "Figma", experience: 5, bio: "Product Designer. Bridging the gap between engineering and design.", skills: ["UI/UX Design", "Figma", "Product Management"] },
  { name: "Dev Patel", email: "dev@example.com", company: "OpenSea", experience: 4, bio: "Web3 Developer for NFT infrastructure.", skills: ["Blockchain", "JavaScript", "React"] },
  { name: "Rohit N", email: "rohit@example.com", company: "Tesla", experience: 6, bio: "Firmware engineer. We write code that steers cars.", skills: ["Rust", "Python", "System Design"] },
  { name: "Sam D", email: "sam@example.com", company: "AWS", experience: 11, bio: "Solutions Architect. Helping startups build on the cloud.", skills: ["AWS", "Cloud Computing", "DevOps"] },
  { name: "Tanya C", email: "tanya@example.com", company: "Zoom", experience: 7, bio: "Video engineering and WebRTC expert. Low latency architectures.", skills: ["WebRTC", "System Design", "Node.js"] },
].map(m => ({ ...m, avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.name.split(' ')[0]}` }));

async function seed() {
  const conn = await getConnection();
  const hash = await bcrypt.hash(PASSWORD_TEXT, 10);

  console.log("🧹 Clearing the database...");
  await conn.execute("SET FOREIGN_KEY_CHECKS = 0");
  await conn.execute("TRUNCATE TABLE Sessions");
  await conn.execute("TRUNCATE TABLE Connections");
  await conn.execute("TRUNCATE TABLE MentorSkills");
  await conn.execute("TRUNCATE TABLE MentorProfile");
  await conn.execute("TRUNCATE TABLE Skills");
  await conn.execute("TRUNCATE TABLE Users");
  await conn.execute("SET FOREIGN_KEY_CHECKS = 1");
  console.log("✅ Database cleared.");

  console.log("🌱 Inserting Skills...");
  for (const s of ALL_SKILLS) {
    await conn.execute("INSERT IGNORE INTO Skills (skill_name) VALUES (?)", [s]);
  }

  console.log("🌱 Inserting Admin...");
  await conn.execute(
    "INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
    [admin.name, admin.email, hash]
  );

  console.log("🌱 Inserting 5 Users...");
  for (const u of students) {
    await conn.execute(
      "INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, 'user')",
      [u.name, u.email, hash]
    );
  }

  console.log("🌱 Inserting 25 Mentors...");
  for (const m of mentors) {
    // Insert user
    const [userRes]: any = await conn.execute(
      "INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, 'mentor')",
      [m.name, m.email, hash]
    );
    const uid = userRes.insertId;

    // Insert profile
    await conn.execute(
      "INSERT INTO MentorProfile (uid, company, experience, bio, verified_by_admin, avatar_url) VALUES (?, ?, ?, ?, ?, ?)",
      [uid, m.company, m.experience, m.bio, true, m.avatar_url]
    );

    // Get mid
    const [profileRows]: any = await conn.execute("SELECT mid FROM MentorProfile WHERE uid = ?", [uid]);
    const mid = profileRows[0].mid;

    // Insert skills
    for (const skillName of m.skills) {
      const [skillRows]: any = await conn.execute("SELECT sid FROM Skills WHERE skill_name = ?", [skillName]);
      if (skillRows.length > 0) {
        await conn.execute("INSERT INTO MentorSkills (mid, sid) VALUES (?, ?)", [mid, skillRows[0].sid]);
      }
    }
  }

  console.log(`\n🎉 Seed Complete!`);
  console.log(`   • Password for ALL accounts is: ${PASSWORD_TEXT}`);
  console.log(`   • 1 Admin, 5 Users, 25 Mentors created.`);

  await conn.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});

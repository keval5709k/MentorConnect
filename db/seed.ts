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

/* ─────────────────── Data ─────────────────── */

const students = [
  { name: "Daksh", email: "daksh@gmail.com", password: "123456" },
  { name: "Milav", email: "milav@gmail.com", password: "123456" },
];

const admin = { name: "Admin", email: "admin@gmail.com", password: "1234567890" };

const mentorPassword = "12345678";

const mentors = [
  {
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    company: "Google",
    experience: 8,
    bio: "Senior Software Engineer at Google with 8+ years of experience in distributed systems and cloud architecture. Passionate about helping aspiring engineers break into big tech.",
    skills: ["JavaScript", "Cloud Computing", "System Design", "Node.js"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aarav",
    verified: true,
  },
  {
    name: "Priya Patel",
    email: "priya.patel@example.com",
    company: "Microsoft",
    experience: 6,
    bio: "Full-stack developer and AI enthusiast at Microsoft. Specializes in building scalable web applications and integrating machine learning models into production systems.",
    skills: ["React", "Python", "Machine Learning", "Cloud Computing"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    verified: true,
  },
  {
    name: "Rohan Mehta",
    email: "rohan.mehta@example.com",
    company: "Amazon",
    experience: 10,
    bio: "Principal engineer with a decade of experience in backend systems, DevOps, and cloud-native architectures. Loves mentoring engineers on career growth and system design interviews.",
    skills: ["DevOps", "Cloud Computing", "System Design", "Python"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan",
    verified: true,
  },
  {
    name: "Sneha Iyer",
    email: "sneha.iyer@example.com",
    company: "Flipkart",
    experience: 5,
    bio: "UI/UX designer turned frontend engineer. Expert in creating beautiful, accessible interfaces. Previously designed experiences used by millions at Flipkart.",
    skills: ["React", "UI/UX Design", "JavaScript", "Mobile Development"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha",
    verified: true,
  },
  {
    name: "Vikram Singh",
    email: "vikram.singh@example.com",
    company: "Razorpay",
    experience: 7,
    bio: "Engineering Manager at Razorpay. Deep expertise in fintech, payments infrastructure, and building high-performance teams. Mentors on both technical and leadership tracks.",
    skills: ["Node.js", "System Design", "Project Management", "DevOps"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram",
    verified: true,
  },
  {
    name: "Ananya Desai",
    email: "ananya.desai@example.com",
    company: "Meta",
    experience: 4,
    bio: "Data scientist at Meta working on recommendation systems. Skilled in Python, ML pipelines, and A/B testing at scale. Eager to guide students entering the data science field.",
    skills: ["Python", "Machine Learning", "Data Science"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya",
    verified: true,
  },
  {
    name: "Karthik Nair",
    email: "karthik.nair@example.com",
    company: "Infosys",
    experience: 12,
    bio: "Technology architect with 12 years of enterprise experience. Expert in cloud migrations, microservices, and digital transformation strategies for large organizations.",
    skills: ["Cloud Computing", "DevOps", "System Design", "Project Management"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Karthik",
    verified: true,
  },
  {
    name: "Meera Joshi",
    email: "meera.joshi@example.com",
    company: "Swiggy",
    experience: 3,
    bio: "Mobile developer at Swiggy specializing in React Native and cross-platform apps. Passionate about open source and building developer communities.",
    skills: ["Mobile Development", "React", "JavaScript"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Meera",
    verified: true,
  },
  // ── 2 UNVERIFIED mentors ──
  {
    name: "Arjun Reddy",
    email: "arjun.reddy@example.com",
    company: "Coinbase",
    experience: 5,
    bio: "Blockchain engineer at Coinbase working on smart contracts and DeFi protocols. Previously built trading platforms handling millions in daily volume.",
    skills: ["Blockchain", "JavaScript", "Cybersecurity", "System Design"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun",
    verified: false,
  },
  {
    name: "Divya Krishnan",
    email: "divya.krishnan@example.com",
    company: "Atlassian",
    experience: 9,
    bio: "Staff product manager at Atlassian with deep experience shipping developer tools used by millions. Mentors on PM career paths, roadmap strategy, and stakeholder management.",
    skills: ["Product Management", "Project Management", "UI/UX Design"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Divya",
    verified: false,
  },
];

/* ─────────────────── Seed ─────────────────── */

async function seed() {
  const conn = await getConnection();

  console.log("🌱  MentorConnect — Full Seed\n");

  // ── 1. Admin ──
  {
    const hash = await bcrypt.hash(admin.password, 10);
    const [r]: any = await conn.execute(
      `INSERT IGNORE INTO Users (name, email, password, role) VALUES (?, ?, ?, 'admin')`,
      [admin.name, admin.email, hash]
    );
    console.log(r.affectedRows ? `✅ Admin  → ${admin.email}  (pwd: ${admin.password})` : `⏩ Admin already exists`);
  }

  // ── 2. Students ──
  for (const s of students) {
    const hash = await bcrypt.hash(s.password, 10);
    const [r]: any = await conn.execute(
      `INSERT IGNORE INTO Users (name, email, password, role) VALUES (?, ?, ?, 'user')`,
      [s.name, s.email, hash]
    );
    console.log(r.affectedRows ? `✅ Student → ${s.email}  (pwd: ${s.password})` : `⏩ Student "${s.name}" already exists`);
  }

  // ── 3. Mentors ──
  const hash = await bcrypt.hash(mentorPassword, 10);
  console.log(`\n📋 Seeding ${mentors.length} mentors (password for all: ${mentorPassword})\n`);

  for (const m of mentors) {
    try {
      // User row
      const [userRes]: any = await conn.execute(
        `INSERT IGNORE INTO Users (name, email, password, role) VALUES (?, ?, ?, 'mentor')`,
        [m.name, m.email, hash]
      );
      let uid: number;
      if (userRes.affectedRows === 0) {
        const [rows]: any = await conn.execute(`SELECT uid FROM Users WHERE email = ?`, [m.email]);
        uid = rows[0].uid;
      } else {
        uid = userRes.insertId;
      }

      // Profile row
      await conn.execute(
        `INSERT IGNORE INTO MentorProfile (uid, company, experience, bio, verified_by_admin, avatar_url)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uid, m.company, m.experience, m.bio, m.verified, m.avatar_url]
      );

      const [profileRows]: any = await conn.execute(`SELECT mid FROM MentorProfile WHERE uid = ?`, [uid]);
      const mid = profileRows[0].mid;

      // Skills
      for (const skillName of m.skills) {
        const [skillRows]: any = await conn.execute(`SELECT sid FROM Skills WHERE skill_name = ?`, [skillName]);
        if (skillRows.length > 0) {
          await conn.execute(`INSERT IGNORE INTO MentorSkills (mid, sid) VALUES (?, ?)`, [mid, skillRows[0].sid]);
        }
      }

      const badge = m.verified ? "✅" : "⏳";
      console.log(`  ${badge} ${m.name} — ${m.company} (${m.experience}yr) ${!m.verified ? "[UNVERIFIED]" : ""}`);
    } catch (err) {
      console.error(`  ❌ Failed "${m.name}":`, err);
    }
  }

  console.log("\n🎉 Done! Summary:");
  console.log(`   • 1 admin     → ${admin.email} / ${admin.password}`);
  console.log(`   • 2 students  → daksh@gmail.com / 123456, milav@gmail.com / 123456`);
  console.log(`   • 8 verified mentors + 2 unverified  (pwd: ${mentorPassword})`);

  await conn.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});

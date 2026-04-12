-- MentorConnect Database Schema
-- Run this in your TiDB Cloud SQL Editor

-- Users table (all roles)
CREATE TABLE IF NOT EXISTS Users (
  uid INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'mentor', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mentor Profile
CREATE TABLE IF NOT EXISTS MentorProfile (
  mid INT AUTO_INCREMENT PRIMARY KEY,
  uid INT NOT NULL UNIQUE,
  company VARCHAR(150) DEFAULT '',
  experience INT DEFAULT 0,
  bio TEXT,
  verified_by_admin BOOLEAN DEFAULT FALSE,
  avatar_url VARCHAR(500) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uid) REFERENCES Users(uid) ON DELETE CASCADE
);

-- Skills
CREATE TABLE IF NOT EXISTS Skills (
  sid INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL UNIQUE
);

-- Mentor-Skills junction
CREATE TABLE IF NOT EXISTS MentorSkills (
  mid INT NOT NULL,
  sid INT NOT NULL,
  PRIMARY KEY (mid, sid),
  FOREIGN KEY (mid) REFERENCES MentorProfile(mid) ON DELETE CASCADE,
  FOREIGN KEY (sid) REFERENCES Skills(sid) ON DELETE CASCADE
);

-- Sessions
CREATE TABLE IF NOT EXISTS Sessions (
  session_id INT AUTO_INCREMENT PRIMARY KEY,
  mentor_id INT NOT NULL,
  user_id INT NOT NULL,
  session_date DATE NOT NULL,
  session_time TIME NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
  meeting_link VARCHAR(500) DEFAULT '',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mentor_id) REFERENCES MentorProfile(mid) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(uid) ON DELETE CASCADE
);

-- Connections (swipe right = connection request)
CREATE TABLE IF NOT EXISTS Connections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mentor_id INT NOT NULL,
  status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_connection (user_id, mentor_id),
  FOREIGN KEY (user_id) REFERENCES Users(uid) ON DELETE CASCADE,
  FOREIGN KEY (mentor_id) REFERENCES MentorProfile(mid) ON DELETE CASCADE
);

-- Seed data
-- Admin user (password: admin123)
INSERT IGNORE INTO Users (name, email, password, role) VALUES
('Admin', 'admin@mentorconnect.com', '$2a$10$8K1p/a0dR1xqM8k.8Akdce0Lfgfsm0hVB4hOvDcOy5uOqjFPhEI6y', 'admin');

-- Sample skills
INSERT IGNORE INTO Skills (skill_name) VALUES
('JavaScript'), ('Python'), ('React'), ('Node.js'), ('Machine Learning'),
('Data Science'), ('UI/UX Design'), ('Cloud Computing'), ('DevOps'),
('Mobile Development'), ('Blockchain'), ('Cybersecurity'),
('Project Management'), ('Product Management'), ('System Design');

-- Video Call Signaling (WebRTC handshake)
CREATE TABLE IF NOT EXISTS VideoSignaling (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  sender_uid INT NOT NULL,
  type ENUM('offer', 'answer', 'ice-candidate') NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES Sessions(session_id) ON DELETE CASCADE,
  FOREIGN KEY (sender_uid) REFERENCES Users(uid) ON DELETE CASCADE
);

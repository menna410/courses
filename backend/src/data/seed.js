import bcrypt from "bcryptjs";
import { User, ROLES } from "../models/User.js";
import { Course } from "../models/Course.js";

const instructorEmail = "demo.instructor@platform.local";
const instructorName = "Demo Instructor";
const instructorPassword = "Instructor123!";

const courses = [
  {
    title: "Full-Stack Web Development Bootcamp",
    category: "Development",
    description: "Build modern web apps with HTML, CSS, JavaScript, Node.js and Express.",
  },
  {
    title: "JavaScript Mastery: From Zero to Hero",
    category: "Development",
    description: "Learn JavaScript fundamentals, ES6+, async programming, and real-world techniques.",
  },
  {
    title: "UI/UX Design Essentials",
    category: "Design",
    description: "Design beautiful interfaces and user experiences with practical UI/UX workflows.",
  },
  {
    title: "Advanced Adobe XD & Figma Workflow",
    category: "Design",
    description: "Create polished design systems and prototypes using Adobe XD and Figma.",
  },
  {
    title: "Digital Marketing Strategy for Beginners",
    category: "Marketing",
    description: "Plan campaigns, reach customers, and measure success across digital channels.",
  },
  {
    title: "Social Media Advertising & Analytics",
    category: "Marketing",
    description: "Launch paid social campaigns and use analytics to optimize your marketing ROI.",
  },
  {
    title: "Startup Business Planning & Growth",
    category: "Business",
    description: "Validate ideas, build plans, and grow a small business from launch to scale.",
  },
  {
    title: "Leadership & Team Building for Managers",
    category: "Business",
    description: "Develop strong leadership habits and build high-performing teams in any company.",
  },
  {
    title: "Fundamentals of Digital Photography",
    category: "Photography",
    description: "Master camera settings, composition, and lighting for stunning photographs.",
  },
  {
    title: "Creative Portrait Photography",
    category: "Photography",
    description: "Learn portrait techniques, posing, editing, and storytelling through photography.",
  },
];

export async function seedDummyData() {
  const courseCount = await Course.countDocuments();
  if (courseCount > 0) {
    return;
  }

  let instructor = await User.findOne({ email: instructorEmail });
  if (!instructor) {
    const passwordHash = await bcrypt.hash(instructorPassword, 12);
    instructor = await User.create({
      name: instructorName,
      email: instructorEmail,
      passwordHash,
      role: ROLES.INSTRUCTOR,
    });
  }

  const seededCourses = courses.map((course) => ({
    ...course,
    instructor: instructor._id,
  }));

  await Course.create(seededCourses);
  console.log(`Seeded ${seededCourses.length} demo courses and categories.`);
}

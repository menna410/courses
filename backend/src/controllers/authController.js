import bcrypt from "bcryptjs";
import { User, ROLES } from "../models/User.js";
import { signToken } from "../utils/token.js";

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const allowedRoles = [ROLES.STUDENT, ROLES.INSTRUCTOR];
    const finalRole = allowedRoles.includes(role) ? role : ROLES.STUDENT;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: finalRole,
    });
    const token = signToken(user._id.toString(), user.role);
    res.status(201).json({
      user,
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = signToken(user._id.toString(), user.role);
    const safe = user.toJSON();
    res.json({ user: safe, token });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}

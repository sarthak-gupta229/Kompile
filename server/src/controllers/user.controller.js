import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { recomputeUserStats } from "../services/userStats.service.js";
import { User } from "../models/user.models.js";

export const updateProjects = asyncHandler(async (req, res) => {
  const { projects } = req.body;
  if (!Array.isArray(projects) || projects.length > 2) {
    throw new ApiError(400, "Choose up to two projects.");
  }
  const entries = projects.map(project => {
    const { name, description, repository = "" } = project ?? {};
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80 ||
        typeof description !== "string" || !description.trim() || description.trim().length > 500) {
      throw new ApiError(400, "Each project needs a name and description.");
    }
    if (typeof repository !== "string" || (repository.trim() &&
        !/^https:\/\/github\.com\/[a-z0-9-]+\/[a-z0-9_.-]+\/?$/i.test(repository.trim()))) {
      throw new ApiError(400, "Use a GitHub repository URL or leave it blank.");
    }
    return { name: name.trim(), description: description.trim(), repository: repository.trim() };
  });
  const user = await User.findByIdAndUpdate(req.user._id, { $set: { projects: entries } },
    { runValidators: true, returnDocument: "after", projection: { projects: 1 } });
  if (!user) throw new ApiError(404, "User not found");
  res.json(new ApiResponse(200, user.projects, "Projects saved"));
});

const updateBasicInfo = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    bio,
    country,
    techStack,
    college,
    degree,
    branch,
    graduationYear,
    leetcodeUsername,
    leetcodeusername,
    codeforcesUsername,
    codeforcesusername,
    githubUsername,
    githubusername,
    gfgUsername,
  } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (firstName !== undefined)
    user.fullname = `${firstName} ${lastName || ""}`.trim();
  if (bio !== undefined) user.bio = bio;
  if (country !== undefined) user.country = country;

  if (techStack !== undefined) {
    if (typeof techStack === "string") {
      user.techStack = techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    } else if (Array.isArray(techStack)) {
      user.techStack = techStack;
    }
  }
  //education
  if (!user.education) user.education = {};
  if (college !== undefined) user.education.institution = college;
  if (degree !== undefined) user.education.degree = degree;
  if (branch !== undefined) user.education.branch = branch;
  if (graduationYear !== undefined) {
    const num = Number(graduationYear);
    user.education.graduationYear =
      graduationYear && !isNaN(num) ? num : undefined;
  }

  // Upsert connected platforms
  const finalLeetcode =
    leetcodeUsername !== undefined ? leetcodeUsername : leetcodeusername;
  const finalCodeforces =
    codeforcesUsername !== undefined ? codeforcesUsername : codeforcesusername;
  const finalGithub =
    githubUsername !== undefined ? githubUsername : githubusername;

  if (gfgUsername !== undefined && typeof gfgUsername !== "string") {
    throw new ApiError(400, "GeeksforGeeks username must be a string");
  }
  const currentGfgHandle = user.connectedPlatforms.find(({ platform }) => platform === "gfg")?.username ?? "";
  const nextGfgHandle = gfgUsername?.trim();
  const gfgChanged = nextGfgHandle !== undefined && nextGfgHandle !== currentGfgHandle;

  const platformUpdates = [
    { key: "gfg", username: nextGfgHandle },
    { key: "leetcode", username: finalLeetcode },
    { key: "codeforces", username: finalCodeforces },
    { key: "github", username: finalGithub },
  ];

  for (const { key, username } of platformUpdates) {
    if (username !== undefined) {
      const existing = user.connectedPlatforms.find((p) => p.platform === key);
      if (existing) {
        existing.username = username;
      } else if (username) {
        user.connectedPlatforms.push({ platform: key, username });
      }
    }
  }

  await user.save({ validateBeforeSave: false });
  if (gfgChanged) await recomputeUserStats(user._id);

  const updatedUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: updatedUser },
        "Basic info updated successfully",
      ),
    );
});

const getBasicInfo = asyncHandler(async (req, res) => {
  const username = req.params.username || req.user?.username;
  let user;
  if (username) {
    user = await User.findOne({ username }).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry -role",
    );
  } else if (req.user?._id) {
    user = await User.findById(req.user._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry -role",
    );
  }
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "Basic info fetched successfully"));
});

const getUserData = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const user = await User.findOne({ username }).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry -role",
  );
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User data fetched successfully"));
});

export { updateBasicInfo, getBasicInfo, getUserData };

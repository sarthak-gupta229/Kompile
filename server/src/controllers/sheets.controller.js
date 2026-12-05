import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { recordServerTiming } from "../utils/server-timing.js";
import mongoose from "mongoose";
import { Sheet } from "../models/sheet.models.js";
import { SheetTopic } from "../models/sheetTopic.models.js";
import { SheetQuestion } from "../models/sheetQuestion.models.js";
import { UserSheetProgress } from "../models/userSheetProgress.models.js";

export const getSheetDetail = asyncHandler(async (req, res) => {
  const startedAt = performance.now();
  const { slug } = req.params;
  const sheet = await Sheet.findOne({ slug, deletedAt: null }).lean();

  if (!sheet) {
    throw new ApiError(400, "Sheet not found");
  }

  const sheetId = sheet._id;

  const [topics, questions, progress] = await Promise.all([
    SheetTopic.find({ sheetId }).sort({ order: 1 }).lean(),
    SheetQuestion.find({ sheetId }).sort({ order: 1 }).lean(),
    UserSheetProgress.find({ userId: req.user?._id, sheetId }).lean(),
  ]);

  const progressMap = new Map(
    progress.map((p) => [p.questionId.toString(), p]),
  );

  const questionsByTopic = new Map();
  for (const question of questions) {
    const key = String(question.topicId);
    const status = progressMap.get(String(question._id));
    const topicQuestions = questionsByTopic.get(key) ?? [];
    topicQuestions.push({
      ...question,
      completed: status?.completed ?? false,
      bookmarked: status?.bookmarked ?? false,
    });
    questionsByTopic.set(key, topicQuestions);
  }

  const topicWithQuestions = topics.map((topic) => {
    const topicQuestions = questionsByTopic.get(String(topic._id)) ?? [];

    const solvedCount = topicQuestions.filter((q) => q.completed).length;
    const bookmarkedCount = topicQuestions.filter((q) => q.bookmarked).length;

    return {
      ...topic,
      questions: topicQuestions,
      solvedCount,
      bookmarkedCount,
      totalCount: topicQuestions.length,
    };
  });

  const overallSolved = progress.filter((p) => p.completed).length;
  const overallBookmarked = progress.filter((p) => p.bookmarked).length;

  recordServerTiming(res, "sheet_data", startedAt);
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        sheet: {
          ...sheet,
          solvedCount: overallSolved,
          bookmarkedCount: overallBookmarked,
        },
        topics: topicWithQuestions,
      },
      "Sheet detail fetched",
    ),
  );
});

export const toggleQuestionProgress = asyncHandler(async (req, res) => {
  const { sheetId, questionId } = req.params;

  if (!await Sheet.exists({ _id: sheetId, deletedAt: null })) throw new ApiError(404, "Sheet not found");
  const question = await SheetQuestion.findOne({ _id: questionId, sheetId });
  if (!question) throw new ApiError(404, "Question not found in this sheet");

  const { completed } = await UserSheetProgress.findOneAndUpdate(
    { userId: req.user._id, questionId: question._id },
    [
      {
        $set: {
          sheetId: question.sheetId,
          completed: { $not: [{ $ifNull: ["$completed", false] }] },
        },
      },
      {
        $set: { completedAt: { $cond: ["$completed", "$$NOW", null] } },
      },
    ],
    { upsert: true, returnDocument: "after", updatePipeline: true },
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      { completed },
      completed ? "Marked complete" : "Marked incomplete",
    ),
  );
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const { sheetId, questionId } = req.params;

  if (!await Sheet.exists({ _id: sheetId, deletedAt: null })) throw new ApiError(404, "Sheet not found");
  const question = await SheetQuestion.findOne({ _id: questionId, sheetId });
  if (!question) throw new ApiError(404, "Question not found in this sheet");

  const existing = await UserSheetProgress.findOne({
    userId: req.user._id,
    sheetId,
    questionId,
  });

  if (existing) {
    existing.bookmarked = !existing.bookmarked;
    await existing.save();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { bookmarked: existing.bookmarked },
          existing.bookmarked ? "Bookmarked" : "Bookmark removed",
        ),
      );
  }

  await UserSheetProgress.create({
    userId: req.user._id,
    sheetId,
    questionId,
    bookmarked: true,
  });
  return res
    .status(200)
    .json(new ApiResponse(200, { bookmarked: true }, "Bookmarked"));
});

export const getAllSheets = asyncHandler(async (req, res) => {
  const startedAt = performance.now();
  const [sheets, progress] = await Promise.all([
    Sheet.find({ deletedAt: null }).lean(),
    UserSheetProgress.aggregate([
      { $match: { userId: req.user._id, completed: true } },
      { $group: { _id: "$sheetId", solved: { $sum: 1 } } },
    ]),
  ]);

  const solvedBySheet = new Map(progress.map(({ _id, solved }) => [String(_id), solved]));
  const withProgress = sheets.map((sheet) => {
    const solvedCount = solvedBySheet.get(String(sheet._id)) ?? 0;
    return {
      ...sheet,
      solvedCount,
      percentSolved: sheet.totalQuestions ? Math.round((solvedCount / sheet.totalQuestions) * 100) : 0,
    };
  });

  recordServerTiming(res, "sheets_data", startedAt);
  return res
    .status(200)
    .json(new ApiResponse(200, withProgress, "Sheets fetched"));
});

export const getBookmarks = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const bookmarks = await UserSheetProgress.aggregate([
    {
      $match: { userId: new mongoose.Types.ObjectId(userId), bookmarked: true },
    },

    {
      $lookup: {
        from: "sheetquestions",
        localField: "questionId",
        foreignField: "_id",
        as: "question",
      },
    },
    { $unwind: "$question" },

    // 3. Join topic name
    {
      $lookup: {
        from: "sheettopics",
        localField: "question.topicId",
        foreignField: "_id",
        as: "topic",
      },
    },
    { $unwind: { path: "$topic", preserveNullAndEmptyArrays: true } },

    // 4. Join sheet info
    {
      $lookup: {
        from: "sheets",
        localField: "question.sheetId",
        foreignField: "_id",
        as: "sheet",
      },
    },
    { $unwind: "$sheet" },
    { $match: { "sheet.deletedAt": null } },

    // 5. Shape the output
    {
      $project: {
        _id: 0,
        questionId: "$question._id",
        sheetId: "$sheet._id",
        sheetName: "$sheet.name",
        sheetSlug: "$sheet.slug",
        title: "$question.title",
        difficulty: "$question.difficulty",
        platform: "$question.platform",
        links: "$question.links",
        topicName: "$topic.name",
        completed: { $ifNull: ["$completed", false] },
        bookmarkedAt: "$updatedAt",
      },
    },

    // 6. Group by sheet
    {
      $group: {
        _id: "$sheetId",
        sheetName: { $first: "$sheetName" },
        sheetSlug: { $first: "$sheetSlug" },
        questions: {
          $push: {
            questionId: "$questionId",
            title: "$title",
            difficulty: "$difficulty",
            platform: "$platform",
            links: "$links",
            topicName: "$topicName",
            completed: "$completed",
            bookmarkedAt: "$bookmarkedAt",
          },
        },
      },
    },

    // 7. Clean up
    {
      $project: {
        _id: 0,
        sheetId: "$_id",
        sheetName: 1,
        sheetSlug: 1,
        questions: 1,
      },
    },

    { $sort: { sheetName: 1 } },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, bookmarks, "Bookmarks fetched"));
});

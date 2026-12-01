export const contestPlatformNames = { leetcode: "LeetCode", gfg: "GeeksforGeeks" };

export function contestQuestionUrl(question) {
  return question.url ?? `https://leetcode.com/problems/${question.slug}/`;
}

import test from "node:test";
import assert from "node:assert/strict";
import { updateProjects } from "../src/controllers/user.controller.js";
import { User } from "../src/models/user.models.js";

const project = { name: "Example", description: "A demo", repository: "https://github.com/demo/example" };
const save = projects => new Promise((resolve, reject) => {
  updateProjects({ user: { _id: "owner" }, body: { projects, userId: "another-user" } },
    { json: resolve }, reject);
});

test("only the authenticated user's projects are updated, including removal", async t => {
  t.mock.method(User, "findByIdAndUpdate", (id, update, options) => {
    assert.equal(id, "owner");
    assert.deepEqual(Object.keys(update.$set), ["projects"]);
    assert.equal(options.runValidators, true);
    return new User(update.$set);
  });
  const result = await save([project, { name: " Second ", description: "Test" }]);
  assert.equal(result.data.length, 2);
  assert.equal(result.data[1].name, "Second");
  assert.equal(result.data[0].repository, project.repository);
  assert.equal((await save([])).data.length, 0);
});

test("invalid projects are rejected before saving", async t => {
  const write = t.mock.method(User, "findByIdAndUpdate", () => null);
  for (const projects of [[project, project, project], [{ ...project, name: " " }],
    [{ ...project, description: "a".repeat(501) }], [{ ...project, repository: "https://github.com.invalid/a/b" }]]) {
    await assert.rejects(save(projects), { statusCode: 400 });
  }
  assert.equal(write.mock.callCount(), 0);
});

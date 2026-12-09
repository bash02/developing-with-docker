const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../server");

function request(server, path) {
  const address = server.address();
  return new Promise((resolve, reject) => {
    http
      .get({ hostname: "127.0.0.1", port: address.port, path }, (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () =>
          resolve({
            status: response.statusCode,
            headers: response.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          }),
        );
      })
      .on("error", reject);
  });
}

test("GET / serves the profile page", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));

  const response = await request(server, "/");
  assert.equal(response.status, 200);
  assert.match(response.headers["content-type"], /html/);
  assert.match(response.body, /User profile/);
});

test("GET /profile-picture serves the image", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));

  const response = await request(server, "/profile-picture");
  assert.equal(response.status, 200);
  assert.match(response.headers["content-type"], /image\/jpg/);
});

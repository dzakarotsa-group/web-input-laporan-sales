import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { handleRequest } from "../server.mjs";

test("serves the dashboard module imported by the login page", async () => {
  const server = createServer(handleRequest);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/leader-dashboard.js`;

  try {
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /leadsForDashboard/);
  } finally {
    await new Promise((resolve, reject) => server.close((error) =>
      error ? reject(error) : resolve()
    ));
  }
});

test("serves installable PWA assets", async () => {
  const server = createServer(handleRequest);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  try {
    const [page, client, whatsappLink, manifest, worker, icon192, icon512] = await Promise.all([
      fetch(`${origin}/`),
      fetch(`${origin}/client.js`),
      fetch(`${origin}/whatsapp-link.js`),
      fetch(`${origin}/manifest.webmanifest`),
      fetch(`${origin}/sw.js`),
      fetch(`${origin}/icon-192.png`),
      fetch(`${origin}/icon-512.png`)
    ]);

    assert.equal(page.status, 200);
    assert.match(await page.text(), /rel="manifest"/);
    assert.equal(client.headers.get("cache-control"), "no-cache");
    assert.equal(whatsappLink.headers.get("cache-control"), "no-cache");
    assert.equal(manifest.status, 200);
    assert.equal(manifest.headers.get("content-type"), "application/manifest+json");
    assert.equal(manifest.headers.get("cache-control"), "no-cache");
    assert.equal(worker.status, 200);
    assert.equal(worker.headers.get("cache-control"), "no-cache");
    assert.match(await worker.text(), /lead-desk-v2/);
    assert.equal(icon192.status, 200);
    assert.equal(icon512.status, 200);
  } finally {
    await new Promise((resolve, reject) => server.close((error) =>
      error ? reject(error) : resolve()
    ));
  }
});

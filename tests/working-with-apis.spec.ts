import { test, expect } from "@playwright/test";
import tags from "../test-data/tags.json";

// test.beforeEach(async ({ page }) => {

// });

test("Has title", async ({ page }) => {
  await page.route(
    "*/**/api/tags",
    // "https://conduit-api.bondaracademy.com/
    async (route) => {
      await route.fulfill({
        // body: JSON.stringify(tags),
        json: tags,
      });
    },
  );

  await page.route("*/**/api/articles?limit=10&offset=0", async (route) => {
    const response = await route.fetch();
    const responseJson = await response.json();
    responseJson.articles[0].title = "Playwright is awesome";
    responseJson.articles[0].description =
      "Playwright is a test automation framework for web applications.";
    await route.fulfill({
      json: responseJson,
    });
  });

  await page.goto("https://conduit.bondaracademy.com/");

  await expect(page.locator(".navbar-brand")).toHaveText(/conduit/);
  await expect(page.locator(".sidebar .tag-pill").first()).toContainText(
    "Automation",
  );
  await expect(page.locator(".preview-link h1").first()).toContainText(
    "Playwright is awesome",
  );
  await expect(page.locator(".preview-link p").first()).toContainText(
    "Playwright is a test automation framework for web applications.",
  );
});

test("Delete article", async ({ page, request }) => {
  const loginResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/users/login/",
    {
      data: {
        user: {
          email: "TechieConso@gmail.com",
          password: "TechieConso123",
        },
      },
    },
  );

  expect(loginResponse.status()).toEqual(200);

  const loginResponseJson = await loginResponse.json();
  const token = loginResponseJson.user.token;

  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles",
    {
      headers: {
        Authorization: `Token ${token}`,
      },
      data: {
        article: {
          title: "Playwright is awesome2",
          description:
            "Playwright is a test automation framework for web applications2.",
          body: "Playwright is a test automation framework for web applications2.",
          tagList: ["Playwright", "Test Automation"],
        },
      },
    },
  );

  expect(newArticleResponse.status()).toEqual(201);

  await page.goto("https://conduit.bondaracademy.com/");
  
  await expect(page.locator(".preview-link h1").first()).toContainText(
    "Playwright is awesome2",
  );
  await page.getByText("Playwright is awesome2").click();
  await page.getByRole("button", { name: "Delete Article" }).first().click();
  await page.waitForResponse(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0",
  );
  await expect(page.locator(".preview-link h1").first()).not.toContainText(
    "Playwright is awesome2",
  );
});

test("Create article", async ({ page, request }) => {
  await page.goto("https://conduit.bondaracademy.com/");
  

  await page.getByText("New Article").click();
  await page
    .getByRole("textbox", { name: "Article Title" })
    .fill("Playwright is awesome3");
  await page
    .getByRole("textbox", { name: "What\'s this article about?" })
    .fill("Playwright is a test automation framework for web applications3.");
  await page
    .getByRole("textbox", { name: "Write your article (in markdown)" })
    .fill("Playwright is a test automation framework for web applications3.");
  await page.getByRole("button", { name: "Publish Article" }).click();
  const createArticleResponse = await page.waitForResponse(
    "https://conduit-api.bondaracademy.com/api/articles/",
  );
  const articleResponseJson = await createArticleResponse.json();
  const slugId = articleResponseJson?.article?.slug;
  // await page.goto(`https://conduit.bondaracademy.com/article/${slugId}`);

  await expect(page.locator(".article-page h1").first()).toContainText(
    "Playwright is awesome3",
  );
  await page.getByText("Home").click();
  await expect(page.locator(".article-preview h1").first()).toContainText(
    "Playwright is awesome3",
  );

  const loginResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/users/login/",
    {
      data: {
        user: {
          email: "TechieConso@gmail.com",
          password: "TechieConso123",
        },
      },
    },
  );
  expect(loginResponse.status()).toEqual(200);
  const loginResponseJson = await loginResponse.json();
  const token = loginResponseJson.user.token;
  const deleteArticleResponse = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slugId}`,
    {
      headers: {
        Authorization: `Token ${token}`,
      },
    },
  );
  expect(deleteArticleResponse.status()).toEqual(204);
});

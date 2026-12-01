import { test as setup, expect } from "@playwright/test";
import fs from "fs";

const authFile = "playwright/.auth/user.json";

setup("authenticate", async ({ page, request }) => {
  if (fs.existsSync(authFile)) {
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

    const storageStateFile = JSON.parse(fs.readFileSync(authFile, "utf8"));
    storageStateFile.origins[0].localStorage[0].value = token;
    fs.writeFileSync(authFile, JSON.stringify(storageStateFile, null, 2));
  } else {
    await page.goto("https://conduit.bondaracademy.com/");
    await page.getByText("Sign in").click();
    await page
      .getByRole("textbox", { name: "Email" })
      .fill("TechieConso@gmail.com");
    await page
      .getByRole("textbox", { name: "Password" })
      .fill("TechieConso123");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("link", { name: "New Article" })).toBeVisible();
    await page.context().storageState({ path: authFile });
  }
});

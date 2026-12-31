# <img src="docs/mark.svg" width="34" height="34" align="center" alt="">  Negotiation Lab

Practice a sales conversation and see what each concession costs.

**[Start a negotiation →](https://ugur10.github.io/negotiation-lab/)**

[![Adding onboarding raises the minimum price to $51,800. Moving the offer across it reveals the cost of the concession.](docs/demo.gif)](https://ugur10.github.io/negotiation-lab/)

<details>
<summary>Usage and local setup</summary>

Replay a case to revisit the last outcome and see how often you opened with a question or accepted immediately. Choose a reply with **1–4**. In Guided mode, the price slider marks the point where the deal matches your next best offer. [Review the deal](docs/detail-1440.png), then try Challenge without hints.

[Desktop](docs/home-1440.png) · [Mobile](docs/home-390.png)

Open `index.html` in a browser. No installation required.

Run `node --test` with Node.js 22+. To refresh the screenshots, install Playwright with `npm install --no-save --package-lock=false playwright@1.56.1`, then run `npx playwright install chromium` and `node capture.mjs`.

</details>

[MIT License](LICENSE) · [Font notices](type.css)

# CRAFTIQUE — Genuine Application Screenshot Collection

All screenshots in this directory are genuine captures from the live running CRAFTIQUE unified application (`http://localhost:3000/craftique/` backed by `http://localhost:5000/api`) at desktop (`1280×800`) and mobile (`390×844`) viewports.

---

## Screenshot Catalog

| # | File | Viewport | Application Screen / Feature Demonstrated |
| :-: | :--- | :---: | :--- |
| 1 | [01-landing-page.png](./01-landing-page.png) | `1280×800` | **Landing Page (`/craftique/`)** — Unified entry point, architectural typography (`Cormorant Garamond` + `Inter`), primary navigation (`Home`, `Explore`, `How It Works`, `About`, `Contact`, `Login`, `Get Started`). |
| 2 | [02-login-page.png](./02-login-page.png) | `1280×800` | **Login Page (`/craftique/login.html`)** — Role selector (`Homeowner`, `Builder`, `Professional`), demo credential quick-fill buttons, and JWT authentication form. |
| 3 | [03-signup-page.png](./03-signup-page.png) | `1280×800` | **Registration Page (`/craftique/signup.html`)** — Account creation with Full Name, Email, Password + Confirm Password validation, and 3-role workspace selection. |
| 4 | [04-explore-network-and-react-bulletins.png](./04-explore-network-and-react-bulletins.png) | `1280×800` | **Explore Network & React 19 Island (`/craftique/explore.html`)** — Verified provider directory (accessible to public guests and Homeowners only; `403` blocked for Builders/Professionals) and the embedded React 19 `TechnicalBulletinsIsland` with clean empty state (all placeholder Lorem Ipsum records removed). |
| 5 | [05-homeowner-dashboard-desktop.png](./05-homeowner-dashboard-desktop.png) | `1280×800` | **Homeowner Dashboard — Desktop (`/craftique/homeowner/index.html`)** — Logged in as Amanjot Singh (`amanjot@craftique.local`), showing unified sidebar (`Overview`, `Explore Network`, `My Requests`, `Received Quotes`, `Active Projects`), live KPI metrics, and request/quote/project workflows. |
| 6 | [06-homeowner-dashboard-mobile.png](./06-homeowner-dashboard-mobile.png) | `390×844` | **Homeowner Dashboard — Mobile** — Responsive layout verification with `0px` horizontal overflow and consistent global typography tokens. |
| 7 | [07-builder-dashboard-desktop.png](./07-builder-dashboard-desktop.png) | `1280×800` | **Builder Dashboard — Desktop (`/craftique/builder/index.html`)** — Logged in as Vikram Malhotra (`vikram@apexstructural.local`), showing **Incoming Requests**, **My Quotations**, and **Active Projects** (React 19 `ProjectsTrackerIsland`) with **Explore Network strictly removed** for competitor privacy. |
| 8 | [08-builder-dashboard-mobile.png](./08-builder-dashboard-mobile.png) | `390×844` | **Builder Dashboard — Mobile** — Responsive Builder portal layout at mobile viewport. |
| 9 | [09-professional-dashboard-desktop.png](./09-professional-dashboard-desktop.png) | `1280×800` | **Professional Dashboard — Desktop (`/craftique/professional/index.html`)** — Logged in as Ar. Maya Sharma (`maya@architects.local`), showing architectural brief management, quotations, and active projects with competitor-privacy isolation enforced. |
| 10 | [10-professional-dashboard-mobile.png](./10-professional-dashboard-mobile.png) | `390×844` | **Professional Dashboard — Mobile** — Responsive Professional portal layout at mobile viewport. |

---

### Notes on Interactive Sub-Views
- **Request Management**, **Quote Management**, and **React 19 Project Tracking (`ProjectsTrackerIsland`)** are integrated directly as live sidebar sections inside the authenticated Homeowner, Builder, and Professional dashboards shown in captures `#5`, `#7`, and `#9`.
- **React 19 `TechnicalBulletinsIsland`** is directly visible inside capture `#4` (`04-explore-network-and-react-bulletins.png`).
- During final packaging, the Chrome DevTools MCP browser-control socket was unavailable for clicking into additional isolated sub-tab captures; no mockups or fabricated images were substituted. All 10 PNGs above are genuine live renders from the running application.

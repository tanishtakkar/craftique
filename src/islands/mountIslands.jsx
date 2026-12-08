import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import TechnicalBulletinsIsland from "./TechnicalBulletinsIsland.jsx";
import ProjectsTrackerIsland from "./ProjectsTrackerIsland.jsx";

const mountedRoots = new WeakMap();

function mountComponent(container, element) {
  if (!container) return;
  let root = mountedRoots.get(container);
  if (!root) {
    container.innerHTML = "";
    root = createRoot(container);
    mountedRoots.set(container, root);
  }
  root.render(<StrictMode>{element}</StrictMode>);
}

export function mountReactIslands() {
  const bulletinsSection = document.getElementById("architectural-bulletins");
  if (bulletinsSection) {
    mountComponent(bulletinsSection, <TechnicalBulletinsIsland />);
  }

  const portalBody = document.querySelector("body[data-portal-role]");
  const portalRole = portalBody?.getAttribute("data-portal-role");

  if (portalRole === "homeowner") {
    const homeownerProjects = document.getElementById("homeowner-projects-section");
    if (homeownerProjects) {
      mountComponent(homeownerProjects, <ProjectsTrackerIsland role="homeowner" />);
    }
  } else if (portalRole === "builder") {
    const builderProjects = document.getElementById("active-projects");
    if (builderProjects) {
      mountComponent(builderProjects, <ProjectsTrackerIsland role="builder" />);
    }
  } else if (portalRole === "professional") {
    const proProjects = document.getElementById("current-projects");
    if (proProjects) {
      mountComponent(proProjects, <ProjectsTrackerIsland role="professional" />);
    }
  }
}

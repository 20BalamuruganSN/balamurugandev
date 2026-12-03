/**
 * Portfolio Script
 * - Projects are stored in arrays (easy to add more later)
 * - Automatically shows Website + Android projects
 */

// ============================================
// 1. WEBSITE PROJECTS (add new ones here)
// ============================================
const websiteProjects = [
  {
    name: "RightHMS",
    url: "https://righthms.com",
    description: "Hotel Management System website for bookings and operations.",
    tech: ["Web", "PHP", "MySQL"]
  },
  {
    name: "RightBill",
    url: "https://rightbill.in",
    description: "Billing and invoice management web application.",
    tech: ["Web", "PHP", "Bootstrap"]
  },
  {
    name: "Meddoz",
    url: "https://meddoz.com",
    description: "Healthcare related website and order management platform.",
    tech: ["Web", "PHP", "MySQL"]
  },
  {
    name: "Sri Ganesh Foods",
    url: "https://sriganeshfoods.in",
    description: "Food business website for Sri Ganes Foods.",
    tech: ["Web", "HTML", "Bootstrap"]
  },
  {
    name: "Smart Steno",
    url: "https://smartsteno.azurewebsites.net/",
    description: "Smart stenography / typing related web application.",
    tech: ["Web", "ASP.NET", "Azure"]
  },
  {
    name: "Smart Service",
    url: "#",
    description: "Spa and Salon management web application with booking features.",
    tech: ["React.js", "MUI", "REST API"]
  },
  {
    name: "ASkeyTech CRM",
    url: "https://crm.askeytech.com",
    description: "CRM system for managing leads, customers and sales pipelines.",
    tech: ["PHP", "MySQL", "Bootstrap"]
  },
  {
    name: "Valli Bricks",
    url: "https://vallibricks.com",
    description: "Business website for Valli Bricks company.",
    tech: ["Web", "React", "Tailwind CSS", "REST API"]
  },
  {
    name: "Meddoz Web Order",
    url: "https://weborder.meddoz.com/",
    description: "Online order management system for Meddoz platform.",
    tech: ["Web", "HTML", "Bootstrap", "MySQL", "PHP"]
  }
];

// ============================================
// 2. ANDROID APP PROJECTS (add new ones here)
// ============================================
const androidProjects = [
  {
    name: "RightHMS",
    url: "https://play.google.com/store/apps/details?id=com.askeytech.righthmsapp",
    description: "Hotel Management Android application for front desk and operations.",
    tech: ["React Native", "Expo", "React Query"]
  },
  {
    name: "ASkeyBiz",
    url: "https://play.google.com/store/apps/details?id=com.askeytech.askeybiz",
    description: "Business management Android application for retail operations.",
    tech: ["React Native", "Expo", "REST API"]
  },
  {
    name: "RightKOT",
    url: "https://play.google.com/store/apps/details?id=com.askeytech.rightkotapp",
    description: "Restaurant Kitchen Order Ticket Android app for real-time orders.",
    tech: ["React Native", "Expo", "AsyncStorage"]
  },
  {
    name: "Infuex",
    url: "#",
    description: "Cryptocurrency mobile application with live market data and WebSocket.",
    tech: ["React Native", "WebSocket", "OAuth"]
  },
  {
    name: "SRI VARI Vehicle Loan",
    url: "Local Use Only",
    description: "Vehicle Loan Management System Android application.",
    tech: ["React Native", "REST API"]
  },
  {
    name: "SPN Mobile App",
    url: "Local Use Only",
    description: "SPN business mobile application for Android users.",
    tech: ["React Native", "Expo"]
  }
];

// ============================================
// 3. FUNCTION TO CREATE PROJECT CARD HTML
// ============================================
function createProjectCard(project, isWebsite = true) {
  const icon = isWebsite ? "bi-globe" : "bi-phone";
  const linkHtml = project.url && project.url !== "#"
    ? `<a href="${project.url}" target="_blank" class="project-link text-primary">
         <i class="bi bi-box-arrow-up-right me-1"></i>Visit Website
       </a>`
    : `<span class="text-muted small">Mobile App</span>`;

  const techBadges = project.tech
    .map(t => `<span class="badge bg-secondary me-1 mb-1">${t}</span>`)
    .join("");

  return `
    <div class="col-md-6 col-lg-4">
      <div class="card project-card border-0 shadow-sm h-100">
        <div class="card-body">
          <div class="d-flex align-items-center mb-2">
            <i class="bi ${icon} text-primary fs-4 me-2"></i>
            <h5 class="card-title mb-0">${project.name}</h5>
          </div>
          <p class="card-text text-muted small">${project.description}</p>
          <div class="mb-2">${techBadges}</div>
          ${linkHtml}
        </div>
      </div>
    </div>
  `;
}

// ============================================
// 4. RENDER ALL PROJECTS ON PAGE LOAD
// ============================================
function renderProjects() {
  const webContainer = document.getElementById("web-projects");
  const androidContainer = document.getElementById("android-projects");

  // Website projects
  if (webContainer) {
    webContainer.innerHTML = websiteProjects
      .map(project => createProjectCard(project, true))
      .join("");
  }

  // Android projects
  if (androidContainer) {
    androidContainer.innerHTML = androidProjects
      .map(project => createProjectCard(project, false))
      .join("");
  }
}

// ============================================
// 5. CLOSE MOBILE MENU WHEN CLICKING LINK
// ============================================
document.addEventListener("DOMContentLoaded", function () {
  // Show projects
  renderProjects();

  // Close navbar on link click (mobile)
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      const navbar = document.querySelector(".navbar-collapse");
      if (navbar && navbar.classList.contains("show")) {
        new bootstrap.Collapse(navbar).hide();
      }
    });
  });
});

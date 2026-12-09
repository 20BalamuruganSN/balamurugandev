const supabaseClient = window.supabase.createClient(
    "https://yvutuzlnkgmpgxcmpckm.supabase.co",
    "sb_publishable_2d3WotVwjfPCyz2dCBB1cQ_zMiesL0c"
);

// ======================================
// 2. HELPER FUNCTIONS
// ======================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

function createLink(url, text, className = "btn btn-outline-primary btn-sm") {
    if (!url) return null;

    try {
        const parsed = new URL(url);

        if (!["https:", "http:"].includes(parsed.protocol)) {
            return null;
        }

        const link = createElement("a", className, text);
        link.href = parsed.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        return link;
    } catch {
        return null;
    }
}


// ======================================
// 3. LOAD WEBSITE AND ANDROID PROJECTS
// ======================================

async function loadProjects() {

    const webContainer = document.getElementById("web-projects");
    const androidContainer = document.getElementById("android-projects");

    try {
        const { data, error } = await supabaseClient
            .from("projects")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        webContainer.replaceChildren();
        androidContainer.replaceChildren();

        if (!data || data.length === 0) {
            webContainer.textContent = "No website projects added yet.";
            androidContainer.textContent = "No Android projects added yet.";
            return;
        }

        data.forEach(project => {

            const column = createElement("div", "col-md-6 col-lg-4");
            const card = createElement("div", "card h-100 shadow-sm border-0");

            if (project.image_url) {
                try {
                    const imageUrl = new URL(project.image_url);

                    if (["https:", "http:"].includes(imageUrl.protocol)) {
                        const image = createElement(
                            "img",
                            "card-img-top"
                        );

                        image.src = imageUrl.href;
                        image.alt = project.title;
                        image.loading = "lazy";
                        image.style.height = "200px";
                        image.style.objectFit = "cover";

                        card.appendChild(image);
                    }
                } catch { }
            }

            const body = createElement("div", "card-body d-flex flex-column");

            body.appendChild(
                createElement("h5", "card-title", project.title)
            );

            body.appendChild(
                createElement(
                    "p",
                    "card-text text-muted",
                    project.description || ""
                )
            );

            const techContainer = createElement(
                "div",
                "d-flex flex-wrap gap-2 mb-3"
            );

            (project.tech_stack || []).forEach(tech => {
                techContainer.appendChild(
                    createElement("span", "badge bg-primary", tech)
                );
            });

            body.appendChild(techContainer);

            const buttons = createElement("div", "d-flex flex-wrap gap-2 mt-auto");

            const github = createLink(project.github_url, "GitHub");
            const live = createLink(project.live_url, "Live Demo", "btn btn-primary btn-sm");

            if (github) buttons.appendChild(github);
            if (live) buttons.appendChild(live);

            body.appendChild(buttons);
            card.appendChild(body);
            column.appendChild(card);

            if (project.category === "Website") {
                webContainer.appendChild(column);
            } else if (project.category === "Android") {
                androidContainer.appendChild(column);
            }

        });

    } catch (error) {
        console.error("Projects loading error:", error);
        webContainer.textContent = "Unable to load website projects.";
        androidContainer.textContent = "Unable to load Android projects.";
    }
}

async function checkPortfolioMode() {
    const { data, error } = await supabaseClient
        .from("profile")
        .select("processing_mode")
        .limit(1)
        .maybeSingle();

    if (error) {
        console.error(error);
        return;
    }

    const processing = data?.processing_mode === true;

    document.getElementById("processing-screen").style.display =
        processing ? "flex" : "none";

    document.getElementById("portfolio-content").style.display =
        processing ? "none" : "block";
}

document.addEventListener("DOMContentLoaded", checkPortfolioMode);
// ======================================
// 4. LOAD PROFILE AND RESUME
// ======================================

async function loadProfile() {
    // console.log("PORTFOLIO SCRIPT LOADED");
    // alert("Portfolio JavaScript is running!");
    const about = document.getElementById("about-text");
    const name = document.getElementById("profile-name");

    try {
        const { data, error } = await supabaseClient
            .from("profile")
            .select("*")
            .limit(1)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            about.textContent = "No profile added yet.";
            return;
        }

        name.textContent = data.full_name || "Your Name";
        about.textContent = data.about || "About information not added.";

        const resume = document.getElementById("resume-link");

        if (resume && data.resume_url) {
            resume.href = data.resume_url;
            resume.style.display = "inline-block";
        }

        const education = document.getElementById("education-details");

        if (education) {
            education.replaceChildren();

            const card = createElement("div", "col-lg-8");
            card.appendChild(createElement("h4", "text-primary", data.degree || "Degree not added"));
            card.appendChild(createElement("p", "", data.college || ""));

            if (data.graduation_year) {
                card.appendChild(createElement("p", "text-muted", "Graduation Year: " + data.graduation_year));
            }

            education.appendChild(card);
        }

    } catch (error) {
        console.error("Profile loading error:", error);
        about.textContent = "Unable to load profile: " + error.message;
    }
}


// ======================================
// 5. LOAD CERTIFICATIONS
// ======================================

async function loadCertifications() {

    const container = document.getElementById("certifications-list");

    try {
        const { data, error } = await supabaseClient
            .from("certifications")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        container.replaceChildren();

        if (!data || data.length === 0) {
            container.textContent = "No certifications added yet.";
            return;
        }

        data.forEach(cert => {

            const column = createElement("div", "col-md-6 col-lg-4");
            const card = createElement("div", "card h-100 shadow-sm border-0 p-3");

            card.appendChild(
                createElement("h5", "card-title", cert.title)
            );

            card.appendChild(
                createElement(
                    "p",
                    "text-muted",
                    cert.organization || ""
                )
            );

            card.appendChild(
                createElement(
                    "p",
                    "small text-muted",
                    cert.issue_date || ""
                )
            );

            const link = createLink(
                cert.certificate_url,
                "View Certificate"
            );

            if (link) {
                card.appendChild(link);
            }

            column.appendChild(card);
            container.appendChild(column);

        });

    } catch (error) {
        console.error("Certifications loading error:", error);
        container.textContent = "Unable to load certifications.";
    }
}


// ======================================
// 6. START PORTFOLIO
// ======================================

async function initPortfolio() {

    console.log("Connecting to Supabase...");

    await Promise.all([
        loadProjects(),
        loadProfile(),
        loadCertifications()
    ]);

    console.log("Portfolio data loading completed!");
}

document.addEventListener("DOMContentLoaded", initPortfolio);

"use strict";

// 1. SUPABASE
const supabaseClient = window.supabase.createClient(
    "https://yvutuzlnkgmpgxcmpckm.supabase.co",
    "sb_publishable_2d3WotVwjfPCyz2dCBB1cQ_zMiesL0c"
);

const $ = id => document.getElementById(id);
const BUCKET = "portfolio-files";

function message(id, text, type = "success") {
    $(id).textContent = text;
    $(id).className = `mt-3 text-${type}`;
}

function dashboard(show) {
    $("login-section").classList.toggle("hidden", show);
    $("admin-dashboard").classList.toggle("hidden", !show);
    $("logout-btn").classList.toggle("hidden", !show);
}

async function setPortfolioMode(enabled) {
    const { error } = await supabaseClient
        .from("profile")
        .update({ processing_mode: enabled })
        .not("id", "is", null);

    if (error) {
        alert(error.message);
        return;
    }

    document.getElementById("portfolio-status").textContent =
        enabled ? "Processing mode enabled" : "Portfolio is live";

    alert("Portfolio status updated!");
}
// 2. AUTHENTICATION

async function checkLogin() {
    const { data: { session } } =
        await supabaseClient.auth.getSession();

    dashboard(!!session);

    if (session) await loadAll();
}

$("login-form").addEventListener("submit", async e => {
    e.preventDefault();

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: $("login-email").value.trim(),
        password: $("login-password").value
    });

    if (error) {
        message("login-message", error.message, "danger");
        return;
    }

    dashboard(true);
    await loadAll();
});

$("logout-btn").addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    dashboard(false);
});

supabaseClient.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") dashboard(false);
});


// 3. FILE UPLOAD

async function uploadFile(file, folder) {
    if (!file) return null;

    const user = await supabaseClient.auth.getUser();

    if (!user.data.user) throw new Error("Please login again.");

    const allowed = folder === "images"
        ? ["image/jpeg", "image/png", "image/webp"]
        : ["application/pdf"];

    if (!allowed.includes(file.type))
        throw new Error("Invalid file type.");

    const maxSize = folder === "images" ? 5 : 10;

    if (file.size > maxSize * 1024 * 1024)
        throw new Error(`Maximum file size is ${maxSize} MB.`);

    const path = `${user.data.user.id}/${folder}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    const { data, error } = await supabaseClient.storage
        .from(BUCKET)
        .upload(path, file);

    if (error) throw error;

    return data.path;
}

function fileUrl(path) {
    if (!path) return null;

    return supabaseClient.storage
        .from(BUCKET)
        .getPublicUrl(path).data.publicUrl;
}


// 4. LOAD ALL DATA

async function loadAll() {
    await Promise.all([
        loadProfile(),
        loadProjects(),
        loadCertifications()
    ]);
}


// 5. PROFILE

async function loadProfile() {
    const { data, error } = await supabaseClient
        .from("profile").select("*").limit(1).maybeSingle();

    if (error) return message("profile-message", error.message, "danger");
    if (!data) return;

    $("full-name").value = data.full_name || "";
    $("about").value = data.about || "";
    $("degree").value = data.degree || "";
    $("college").value = data.college || "";
    $("graduation-year").value = data.graduation_year || "";
}

$("profile-form").addEventListener("submit", async e => {
    e.preventDefault();

    try {
        const { data: existing, error: findError } = await supabaseClient
            .from("profile").select("id").limit(1).maybeSingle();

        if (findError) throw findError;

        const profile = {
            full_name: $("full-name").value.trim(),
            about: $("about").value.trim(),
            degree: $("degree").value.trim(),
            college: $("college").value.trim(),
            graduation_year: $("graduation-year").value.trim()
        };

        const file = $("resume-file").files[0];

        if (file)
            profile.resume_url = fileUrl(await uploadFile(file, "resumes"));

        const result = existing
            ? await supabaseClient.from("profile").update(profile).eq("id", existing.id)
            : await supabaseClient.from("profile").insert(profile);

        if (result.error) throw result.error;

        message("profile-message", "Profile saved successfully!");
        $("resume-file").value = "";

    } catch (error) {
        message("profile-message", error.message, "danger");
    }
});


// 6. PROJECTS

async function loadProjects() {
    const { data, error } = await supabaseClient
        .from("projects").select("*").order("created_at", { ascending: false });

    if (error) throw error;

    const container = $("admin-project-list");
    container.replaceChildren();

    if (!data?.length) {
        container.textContent = "No projects found.";
        return;
    }

    data.forEach(p => {
        const item = document.createElement("div");
        item.className = "project-item";

        const title = document.createElement("strong");
        title.textContent = p.title;

        const edit = document.createElement("button");
        edit.className = "btn btn-sm btn-outline-primary ms-2";
        edit.textContent = "Edit";
        edit.onclick = () => editProject(p);

        const del = document.createElement("button");
        del.className = "btn btn-sm btn-outline-danger ms-2";
        del.textContent = "Delete";
        del.onclick = () => deleteProject(p.id);

        item.append(title, edit, del);
        container.appendChild(item);
    });
}

$("project-form").addEventListener("submit", async e => {
    e.preventDefault();

    try {
        const id = $("project-id").value;
        const file = $("project-image").files[0];

        const project = {
            title: $("project-title").value.trim(),
            description: $("project-description").value.trim(),
            category: $("project-category").value,
            tech_stack: $("project-tech").value.split(",").map(t => t.trim()).filter(Boolean),
            github_url: $("github-url").value.trim() || null,
            live_url: $("live-url").value.trim() || null
        };

        if (file)
            project.image_url = fileUrl(await uploadFile(file, "images"));

        const result = id
            ? await supabaseClient.from("projects").update(project).eq("id", id)
            : await supabaseClient.from("projects").insert(project);

        if (result.error) throw result.error;

        message("project-message", id ? "Project updated!" : "Project added!");

        $("project-form").reset();
        $("project-id").value = "";
        $("project-submit-btn").textContent = "Add Project";
        $("cancel-edit-btn").classList.add("hidden");

        await loadProjects();

    } catch (error) {
        message("project-message", error.message, "danger");
    }
});

function editProject(p) {
    $("project-id").value = p.id;
    $("project-title").value = p.title || "";
    $("project-description").value = p.description || "";
    $("project-category").value = p.category || "";
    $("project-tech").value = (p.tech_stack || []).join(", ");
    $("github-url").value = p.github_url || "";
    $("live-url").value = p.live_url || "";
    $("project-submit-btn").textContent = "Update Project";
    $("cancel-edit-btn").classList.remove("hidden");
    $("project-form").scrollIntoView({ behavior: "smooth" });
}

$("cancel-edit-btn").addEventListener("click", () => {
    $("project-form").reset();
    $("project-id").value = "";
    $("project-submit-btn").textContent = "Add Project";
    $("cancel-edit-btn").classList.add("hidden");
});

async function deleteProject(id) {
    if (!confirm("Delete this project?")) return;

    const { error } = await supabaseClient
        .from("projects").delete().eq("id", id);

    if (error) return message("project-message", error.message, "danger");

    message("project-message", "Project deleted!");
    await loadProjects();
}


// 7. CERTIFICATIONS

async function loadCertifications() {
    const { data, error } = await supabaseClient
        .from("certifications").select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;

    const container = $("admin-certification-list");
    container.replaceChildren();

    if (!data?.length) {
        container.textContent = "No certifications found.";
        return;
    }

    data.forEach(c => {
        const item = document.createElement("div");
        item.className = "project-item";

        const title = document.createElement("strong");
        title.textContent = c.title;

        const edit = document.createElement("button");
        edit.className = "btn btn-sm btn-outline-primary ms-2";
        edit.textContent = "Edit";
        edit.onclick = () => editCertification(c);

        const del = document.createElement("button");
        del.className = "btn btn-sm btn-outline-danger ms-2";
        del.textContent = "Delete";
        del.onclick = () => deleteCertification(c.id);

        item.append(title, edit, del);
        container.appendChild(item);
    });
}

$("certification-form").addEventListener("submit", async e => {
    e.preventDefault();

    try {
        const id = $("certification-id").value;

        const cert = {
            title: $("cert-title").value.trim(),
            organization: $("cert-organization").value.trim(),
            issue_date: $("cert-date").value || null,
            certificate_url: $("cert-url").value.trim() || null
        };

        const result = id
            ? await supabaseClient.from("certifications").update(cert).eq("id", id)
            : await supabaseClient.from("certifications").insert(cert);

        if (result.error) throw result.error;

        $("certification-form").reset();
        $("certification-id").value = "";

        message("certification-message", "Certification saved!");
        await loadCertifications();

    } catch (error) {
        message("certification-message", error.message, "danger");
    }
});

function editCertification(c) {
    $("certification-id").value = c.id;
    $("cert-title").value = c.title || "";
    $("cert-organization").value = c.organization || "";
    $("cert-date").value = c.issue_date || "";
    $("cert-url").value = c.certificate_url || "";
    $("certification-form").scrollIntoView({ behavior: "smooth" });
}

async function deleteCertification(id) {
    if (!confirm("Delete this certification?")) return;

    const { error } = await supabaseClient
        .from("certifications").delete().eq("id", id);

    if (error) return message("certification-message", error.message, "danger");

    message("certification-message", "Certification deleted!");
    await loadCertifications();
}


// 8. START ADMIN

document.addEventListener("DOMContentLoaded", async () => {
    try {
        await checkLogin();
    } catch (error) {
        console.error(error);
        dashboard(false);
    }
});



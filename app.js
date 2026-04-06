(function () {
  const data = window.PROFILE_DATA;
  const $ = (id) => document.getElementById(id);

  $("heroName").textContent = data.name;
  $("heroHeadline").textContent = data.headline;
  $("aboutText").textContent = data.about;
  $("year").textContent = new Date().getFullYear();

  ["linkedinBtn", "contactLinkedIn"].forEach((id) => {
    $(id).href = data.links.linkedin;
  });
  ["githubBtn", "contactGitHub"].forEach((id) => {
    $(id).href = data.links.github;
  });

  const facts = $("quickFacts");
  data.quickFacts.forEach((fact) => {
    const li = document.createElement("li");
    li.textContent = fact;
    facts.appendChild(li);
  });

  const experienceList = $("experienceList");
  data.experience.forEach((item) => {
    const div = document.createElement("div");
    div.className = "timeline-item";
    div.innerHTML = `
      <h3>${item.role} @ ${item.company}</h3>
      <div class="timeline-meta">${item.period}</div>
      <p>${item.summary}</p>
    `;
    experienceList.appendChild(div);
  });

  const skillsWrap = $("skillsWrap");
  data.skills.forEach((skill) => {
    const chip = document.createElement("span");
    chip.className = "skill-chip";
    chip.textContent = skill;
    skillsWrap.appendChild(chip);
  });

  function renderProjectCard(repo) {
    const article = document.createElement("article");
    article.className = "project-card";
    article.innerHTML = `
      <h3>${repo.name}</h3>
      <p class="muted">${repo.description || "No description provided."}</p>
      <p><strong>${repo.language || "N/A"}</strong> · ★ ${repo.stargazers_count ?? 0}</p>
      <a href="${repo.html_url}" target="_blank" rel="noreferrer">View repository →</a>
    `;
    return article;
  }

  function renderFallbackProjects() {
    const grid = $("projectsGrid");
    grid.innerHTML = "";
    data.featuredRepos.forEach((name) => {
      const article = document.createElement("article");
      article.className = "project-card";
      article.innerHTML = `
        <h3>${name}</h3>
        <p class="muted">Featured repository from GitHub profile.</p>
        <a href="${data.links.github}/${name}" target="_blank" rel="noreferrer">Open repo →</a>
      `;
      grid.appendChild(article);
    });
  }

  async function loadGitHubProjects() {
    const username = data.links.github.split("/").filter(Boolean).pop();
    if (!username) {
      renderFallbackProjects();
      return;
    }

    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
      if (!response.ok) {
        throw new Error(`GitHub API responded with ${response.status}`);
      }

      const repos = await response.json();
      const selected = repos
        .filter((repo) => data.featuredRepos.includes(repo.name))
        .sort((a, b) => b.stargazers_count - a.stargazers_count);

      if (!selected.length) {
        renderFallbackProjects();
        return;
      }

      const grid = $("projectsGrid");
      grid.innerHTML = "";
      selected.forEach((repo) => grid.appendChild(renderProjectCard(repo)));
    } catch (_error) {
      renderFallbackProjects();
    }
  }

  const THEME_KEY = "portfolio_theme";
  const applyTheme = (value) => {
    if (value === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  };

  applyTheme(localStorage.getItem(THEME_KEY) || "dark");
  $("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.classList.contains("light") ? "dark" : "light";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  loadGitHubProjects();
})();

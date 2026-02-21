const STORAGE_KEY = "insightpoll_mvp_v1";

const state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"session":null,"responses":[],"history":[]}');

const sessionForm = document.getElementById("session-form");
const responseForm = document.getElementById("response-form");

const sessionInfo = document.getElementById("session-info");
const audienceSection = document.getElementById("audience-section");
const analyticsSection = document.getElementById("analytics-section");
const historySection = document.getElementById("history-section");

const answerSelect = document.getElementById("answer");
const overallDiv = document.getElementById("overall");
const breakdownsDiv = document.getElementById("breakdowns");
const insightsUl = document.getElementById("insights");
const historyText = document.getElementById("history-text");

const metadataFields = ["age_group", "gender", "profession"];

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatPercent(numerator, denominator) {
  if (!denominator) return "0%";
  return `${Math.round((numerator / denominator) * 100)}%`;
}

function createSession(title, question, options, enabledMetadata) {
  if (state.session) {
    state.history.push({
      sessionId: state.session.id,
      question: state.session.question,
      responses: state.responses,
    });
  }

  state.session = {
    id: `S-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    title,
    question,
    options,
    metadata: enabledMetadata,
  };
  state.responses = [];
  save();
}

function renderSession() {
  if (!state.session) return;
  const joinLink = `${location.origin}${location.pathname}?session=${state.session.id}`;
  sessionInfo.classList.remove("hidden");
  sessionInfo.innerHTML = `
    <p><strong>Session:</strong> ${state.session.title}</p>
    <p><strong>Question:</strong> ${state.session.question}</p>
    <p><strong>Short code:</strong> ${state.session.id}</p>
    <p><strong>Join link:</strong> <a href="${joinLink}">${joinLink}</a></p>
  `;

  audienceSection.classList.remove("hidden");
  analyticsSection.classList.remove("hidden");
  historySection.classList.remove("hidden");

  answerSelect.innerHTML = state.session.options
    .map((option) => `<option>${option}</option>`)
    .join("");

  toggleMetadataField("age_group", "age-wrap");
  toggleMetadataField("gender", "gender-wrap");
  toggleMetadataField("profession", "profession-wrap");
}

function toggleMetadataField(field, elementId) {
  const el = document.getElementById(elementId);
  el.classList.toggle("hidden", !state.session.metadata.includes(field));
}

function addResponse(formData) {
  const response = {
    userId: `${state.session.id}_${Date.now().toString(36)}`,
    answer: formData.answer,
  };

  if (state.session.metadata.includes("age_group")) response.age_group = formData.age_group;
  if (state.session.metadata.includes("gender")) response.gender = formData.gender;
  if (state.session.metadata.includes("profession")) response.profession = formData.profession || "Unspecified";

  state.responses.push(response);
  save();
}

function groupBy(list, key) {
  return list.reduce((acc, item) => {
    const value = item[key] || "Unspecified";
    acc[value] = acc[value] || [];
    acc[value].push(item);
    return acc;
  }, {});
}

function renderOverall() {
  const total = state.responses.length;
  const counts = Object.fromEntries(state.session.options.map((opt) => [opt, 0]));
  state.responses.forEach((r) => { counts[r.answer] = (counts[r.answer] || 0) + 1; });

  overallDiv.innerHTML = `<h3>${state.session.question}</h3><p><strong>Total responses:</strong> ${total}</p>` +
    `<div class="metric-grid">` +
    Object.entries(counts).map(([option, count]) => `
      <div class="metric">
        <div><strong>${option}</strong> — ${formatPercent(count, total)} (${count}/${total})</div>
        <div class="bar"><span style="width:${total ? (count / total) * 100 : 0}%"></span></div>
      </div>
    `).join("") +
    `</div>`;
}

function renderBreakdowns() {
  const html = [];
  metadataFields.forEach((field) => {
    if (!state.session.metadata.includes(field)) return;
    const groups = groupBy(state.responses, field);
    const fieldTitle = field.replace("_", " ");
    html.push(`<h4>By ${fieldTitle}</h4><div class="metric-grid">`);

    Object.entries(groups).forEach(([groupName, responses]) => {
      const optionCounts = Object.fromEntries(state.session.options.map((opt) => [opt, 0]));
      responses.forEach((r) => { optionCounts[r.answer] = (optionCounts[r.answer] || 0) + 1; });
      const top = Object.entries(optionCounts).sort((a, b) => b[1] - a[1])[0];
      html.push(`<div class="metric"><strong>${groupName}</strong><br/>Top preference: ${top[0]} (${formatPercent(top[1], responses.length)})</div>`);
    });

    html.push(`</div>`);
  });

  breakdownsDiv.innerHTML = html.join("") || "<p>No metadata fields enabled.</p>";
}

function renderInsights() {
  const insights = [];
  const total = state.responses.length;

  if (!total) {
    insightsUl.innerHTML = "<li>Waiting for responses to generate insights.</li>";
    return;
  }

  metadataFields.forEach((field) => {
    if (!state.session.metadata.includes(field)) return;
    const groups = Object.entries(groupBy(state.responses, field));
    if (groups.length < 2) return;

    const winnerByGroup = groups.map(([groupName, responses]) => {
      const optionCounts = Object.fromEntries(state.session.options.map((opt) => [opt, 0]));
      responses.forEach((r) => { optionCounts[r.answer] += 1; });
      const [option, votes] = Object.entries(optionCounts).sort((a, b) => b[1] - a[1])[0];
      const pct = votes / responses.length;
      return { groupName, option, pct };
    });

    winnerByGroup.sort((a, b) => b.pct - a.pct);
    const strongest = winnerByGroup[0];
    const weakest = winnerByGroup[winnerByGroup.length - 1];
    const gap = Math.round((strongest.pct - weakest.pct) * 100);

    if (gap >= 15 && strongest.option === weakest.option) {
      insights.push(`${field.replace("_", " ")} segment '${strongest.groupName}' shows the strongest preference for ${strongest.option} (${Math.round(strongest.pct * 100)}%), with a ${gap}% gap over '${weakest.groupName}'.`);
    } else if (gap >= 15) {
      insights.push(`${field.replace("_", " ")} splits audience preference: '${strongest.groupName}' leans ${strongest.option} while '${weakest.groupName}' leans ${weakest.option}.`);
    }
  });

  if (!insights.length) insights.push("No statistically strong segment gap yet. Keep collecting responses.");
  insightsUl.innerHTML = insights.map((item) => `<li>${item}</li>`).join("");
}

function renderHistory() {
  const all = [...state.history, state.session ? { responses: state.responses } : null].filter(Boolean);
  const recent = all.slice(-10).flatMap((s) => s.responses);

  if (!recent.length) {
    historyText.textContent = "No historical data yet. Complete a session and start another to unlock cross-session patterns.";
    return;
  }

  const under25 = recent.filter((r) => r.age_group === "18-25");
  if (!under25.length) {
    historyText.textContent = `Across ${all.length} session(s), ${recent.length} responses captured. Add age metadata for stronger cross-session intelligence.`;
    return;
  }

  const optionCounts = Object.fromEntries(state.session.options.map((o) => [o, 0]));
  under25.forEach((r) => { optionCounts[r.answer] = (optionCounts[r.answer] || 0) + 1; });
  const [topOption, votes] = Object.entries(optionCounts).sort((a, b) => b[1] - a[1])[0];

  historyText.textContent = `Across ${all.length} session(s), users aged 18-25 most often prefer '${topOption}' (${formatPercent(votes, under25.length)}).`;
}

function renderAll() {
  if (!state.session) return;
  renderSession();
  renderOverall();
  renderBreakdowns();
  renderInsights();
  renderHistory();
}

sessionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const enabledMetadata = [...document.querySelectorAll('input[name="meta"]:checked')].map((i) => i.value);
  const options = document.getElementById("poll-options").value.split(",").map((o) => o.trim()).filter(Boolean);
  createSession(
    document.getElementById("session-title").value.trim(),
    document.getElementById("poll-question").value.trim(),
    options,
    enabledMetadata,
  );
  renderAll();
});

responseForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!state.session) return;
  addResponse({
    age_group: document.getElementById("age-group").value,
    gender: document.getElementById("gender").value,
    profession: document.getElementById("profession").value.trim(),
    answer: document.getElementById("answer").value,
  });
  renderOverall();
  renderBreakdowns();
  renderInsights();
  renderHistory();
  responseForm.reset();
});

renderAll();

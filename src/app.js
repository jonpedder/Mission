import { config } from "./config.js";

const missions = [
  { id: "m1", title: "Wildland Mutual Aid 24-07", description: "Interagency response, evacuation support, and resource staging.", status: "active", members: 18, tasks: 12, updated: "Just now", center: [-117.185, 34.055], zoom: 10 },
  { id: "m2", title: "River Flood Readiness", description: "Pre-position teams, inspect levees, and monitor crossings.", status: "active", members: 11, tasks: 6, updated: "4 min", center: [-117.39, 33.98], zoom: 10 },
  { id: "m3", title: "Stadium Event 06-18", description: "Unified command plan for public safety and medical response.", status: "draft", members: 9, tasks: 4, updated: "22 min", center: [-117.33, 34.10], zoom: 12 },
  { id: "m4", title: "Winter Storm Review", description: "Completed after-action package and operational timeline.", status: "complete", members: 23, tasks: 19, updated: "May 28", center: [-117.05, 34.22], zoom: 9 }
];

const teams = [
  { name: "Command", code: "C", color: "#f2a900", members: 4, online: 4, lead: "A. Chen" },
  { name: "Operations Alpha", code: "A", color: "#4da3ff", members: 6, online: 5, lead: "M. Rivera" },
  { name: "Evacuation Group", code: "E", color: "#bd8cff", members: 5, online: 5, lead: "J. Patel" },
  { name: "Logistics", code: "L", color: "#36b37e", members: 3, online: 2, lead: "S. Morgan" }
];

const layers = [
  { group: "Live operations", items: [
    { id: "members", label: "Mission members", color: "#4da3ff", checked: true },
    { id: "tasks", label: "Open tasks", color: "#f2a900", checked: true },
    { id: "reports", label: "Field reports", color: "#ff4664", checked: true },
    { id: "tracks", label: "Recent tracks", color: "#36b37e", checked: true }
  ]},
  { group: "Mission context", items: [
    { id: "aoi", label: "Mission area", color: "#bd8cff", checked: true },
    { id: "perimeter", label: "Incident perimeter", color: "#ff785a", checked: true },
    { id: "roads", label: "Road restrictions", color: "#f2c94c", checked: false }
  ]}
];

const activities = [
  { icon: "!", color: "#ff4664", title: "Priority report submitted", time: "1 min", text: "Operations Alpha reported active fire behavior near Division A." },
  { icon: "✓", color: "#36b37e", title: "Task completed", time: "3 min", text: "Evacuation Group completed the East Ridge welfare check." },
  { icon: "↗", color: "#4da3ff", title: "Team entered geofence", time: "6 min", text: "Engine 24 entered the North Staging geofence." },
  { icon: "+", color: "#f2a900", title: "New task assigned", time: "9 min", text: "Establish traffic control at Highway 18 and Mill Creek Road." },
  { icon: "●", color: "#bd8cff", title: "Location update", time: "12 min", text: "Evacuation Group moved to Sector Echo." },
  { icon: "▣", color: "#4da3ff", title: "Situation report", time: "18 min", text: "Air Operations posted the 1400 operational summary." }
];

const tasks = [
  { title: "Establish traffic control", status: "Assigned", team: "Operations Alpha", due: "15:30", priority: "Immediate", color: "#ff4664" },
  { title: "Confirm shelter capacity", status: "In Progress", team: "Evacuation Group", due: "16:00", priority: "Urgent", color: "#f2a900" },
  { title: "Deploy portable repeater", status: "Assigned", team: "Logistics", due: "16:15", priority: "Urgent", color: "#f2a900" },
  { title: "Inspect Division A access", status: "In Progress", team: "Operations Alpha", due: "16:30", priority: "Routine", color: "#4da3ff" },
  { title: "Prepare evening briefing", status: "Unassigned", team: "Command", due: "17:00", priority: "Routine", color: "#4da3ff" }
];

const reports = [
  { title: "Fire behavior observation", type: "Priority", author: "M. Rivera", time: "1 min" },
  { title: "Evacuation route assessment", type: "Field", author: "J. Patel", time: "14 min" },
  { title: "Staging area status", type: "Logistics", author: "S. Morgan", time: "27 min" },
  { title: "Medical branch summary", type: "Situation", author: "D. Okafor", time: "41 min" },
  { title: "Air operations summary", type: "Situation", author: "K. James", time: "53 min" }
];

const chat = [
  { initials: "AC", name: "A. Chen", time: "14:21", text: "Command to all teams: operational period briefing moves to 16:30." },
  { initials: "MR", name: "M. Rivera", time: "14:23", text: "Operations Alpha copies. Traffic control team is en route." },
  { initials: "JP", name: "J. Patel", time: "14:25", text: "Evacuation Group has completed the East Ridge welfare check." }
];

const state = { selectedMission: "m1", missionFilter: "all", missionSearch: "", map: null, view: null, graphics: {}, reviewMode: false, identityManager: null, portal: null, signedIn: false };

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
}

function toast(message) {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.querySelector("#toastRegion").append(node);
  setTimeout(() => node.remove(), 3500);
}

function renderMissions() {
  const list = document.querySelector("#missionList");
  const filtered = missions.filter(m => (state.missionFilter === "all" || m.status === state.missionFilter) && `${m.title} ${m.description}`.toLowerCase().includes(state.missionSearch));
  list.innerHTML = filtered.map(m => `<li><button class="mission-card ${m.id === state.selectedMission ? "active" : ""}" data-mission-id="${m.id}">
    <header><h3>${escapeHtml(m.title)}</h3><span class="status-chip ${m.status}">${m.status}</span></header>
    <p>${escapeHtml(m.description)}</p>
    <div class="mission-meta"><span>${m.members} members</span><span>${m.tasks} tasks</span><span>${m.updated}</span></div>
  </button></li>`).join("") || `<li class="panel-section"><p>No missions match this filter.</p></li>`;
  list.querySelectorAll("[data-mission-id]").forEach(button => button.addEventListener("click", () => selectMission(button.dataset.missionId)));
}

function renderTeams() {
  document.querySelector("#teamList").innerHTML = teams.map(t => `<li class="team-card"><header><span class="team-symbol" style="--team-color:${t.color}">${t.code}</span><h3>${t.name}</h3><i class="presence" title="Team online"></i></header><p>${t.online}/${t.members} online · Lead: ${t.lead}</p></li>`).join("");
}

function renderLayers() {
  document.querySelector("#layerList").innerHTML = layers.map(group => `<section class="layer-group"><h3>${group.group}</h3>${group.items.map(item => `<label class="layer-row"><input type="checkbox" data-layer="${item.id}" ${item.checked ? "checked" : ""}><i class="layer-swatch" style="--swatch:${item.color}"></i><b>${item.label}</b></label>`).join("")}</section>`).join("");
  document.querySelectorAll("[data-layer]").forEach(input => input.addEventListener("change", () => {
    const layer = state.graphics[input.dataset.layer];
    if (layer) layer.visible = input.checked;
    toast(`${input.closest("label").innerText.trim()} ${input.checked ? "shown" : "hidden"}`);
  }));
}

function renderActivity() {
  document.querySelector("#activityFeed").innerHTML = activities.map(a => `<li><span class="feed-icon" style="--event-color:${a.color}">${a.icon}</span><div class="feed-body"><header><strong>${a.title}</strong><time>${a.time}</time></header><p>${a.text}</p></div></li>`).join("");
}

function renderTasks() {
  document.querySelector("#taskBoard").innerHTML = tasks.map(t => `<article class="task-card" style="--priority-color:${t.color}" tabindex="0"><header><h3>${t.title}</h3><span class="status-chip ${t.status === "In Progress" ? "active" : "draft"}">${t.status}</span></header><p>${t.team}</p><div class="task-meta"><span>${t.priority}</span><span>Due ${t.due}</span></div></article>`).join("");
  document.querySelectorAll(".task-card").forEach((card, i) => card.addEventListener("click", () => focusDemoGraphic("tasks", i)));
}

function renderReports() {
  document.querySelector("#reportList").innerHTML = reports.map((r, i) => `<li data-report-index="${i}"><header><h3>${r.title}</h3><span class="status-chip ${r.type === "Priority" ? "draft" : "complete"}">${r.type}</span></header><p>${r.author} · ${r.time} ago</p></li>`).join("");
  document.querySelectorAll("[data-report-index]").forEach(item => item.addEventListener("click", () => focusDemoGraphic("reports", Number(item.dataset.reportIndex))));
}

function renderChat() {
  document.querySelector("#chatList").innerHTML = chat.map(c => `<li><span class="avatar">${c.initials}</span><div class="chat-message"><header><strong>${c.name}</strong><time>${c.time}</time></header><p>${escapeHtml(c.text)}</p></div></li>`).join("");
}

function selectMission(id) {
  state.selectedMission = id;
  const mission = missions.find(m => m.id === id);
  document.querySelector("#activeMissionName").textContent = mission.title;
  document.querySelector("#memberTotal").textContent = mission.members;
  document.querySelector("#taskTotal").textContent = mission.tasks;
  document.querySelector("#updatedLabel").textContent = `Updated ${mission.updated.toLowerCase()}`;
  renderMissions();
  if (state.view) state.view.goTo({ center: mission.center, zoom: mission.zoom }, { duration: 900 }).catch(() => {});
  toast(`${mission.title} selected`);
}

function switchTab(side, name) {
  document.querySelectorAll(`[data-${side}-tab]`).forEach(button => button.classList.toggle("active", button.dataset[`${side}Tab`] === name));
  document.querySelectorAll(`[data-${side}-view]`).forEach(view => view.classList.toggle("active", view.dataset[`${side}View`] === name));
}

function openDialog(type) {
  const dialog = document.querySelector("#editorDialog");
  const title = document.querySelector("#dialogTitle");
  const eyebrow = document.querySelector("#dialogEyebrow");
  const fields = document.querySelector("#dialogFields");
  const submit = document.querySelector("#dialogSubmit");
  if (type === "mission") {
    eyebrow.textContent = "MISSION PLANNING"; title.textContent = "Create mission"; submit.textContent = "Create draft";
    fields.innerHTML = `<label class="full">Mission name<input name="name" required placeholder="Enter mission name"></label><label>Status<select name="status"><option>Draft</option><option>Active</option></select></label><label>Start date<input type="date" name="start"></label><label class="full">Description<textarea name="description" placeholder="Operational purpose and objectives"></textarea></label><label>Operational WebMap<input name="webmap" placeholder="Optional item ID"></label><label>Portal group<input name="group" placeholder="Created during provisioning" readonly></label>`;
  } else if (type === "task") {
    eyebrow.textContent = "WORKFLOW MANAGER JOB"; title.textContent = "Create operational task"; submit.textContent = "Create task";
    fields.innerHTML = `<label class="full">Task title<input name="title" required placeholder="What must be completed?"></label><label>Priority<select><option>Routine</option><option>Urgent</option><option>Immediate</option></select></label><label>Assigned team<select>${teams.map(t => `<option>${t.name}</option>`).join("")}</select></label><label>Due date<input type="datetime-local"></label><label>Required report<select><option>None</option><option>Field report</option><option>Situation report</option></select></label><label class="full">Instructions<textarea placeholder="Location, objectives, constraints, and completion criteria"></textarea></label>`;
  } else {
    eyebrow.textContent = "FIELD REPORT"; title.textContent = "Submit mission report"; submit.textContent = "Submit report";
    fields.innerHTML = `<label>Report type<select><option>Situation report</option><option>Priority observation</option><option>Safety report</option><option>Resource status</option></select></label><label>Severity<select><option>Routine</option><option>Elevated</option><option>Critical</option></select></label><label class="full">Title<input required placeholder="Report title"></label><label class="full">Observation<textarea placeholder="Record the operational observation"></textarea></label><label>Location<input value="Use map selection" readonly></label><label>Attachment<input type="file" accept="image/*"></label>`;
  }
  dialog.dataset.type = type;
  dialog.showModal();
}

function toggleSettings(open) {
  document.querySelector("#settingsDrawer").classList.toggle("open", open);
  document.querySelector("#settingsDrawer").setAttribute("aria-hidden", String(!open));
  document.querySelector("#backdrop").classList.toggle("open", open);
}

function focusDemoGraphic(group, index) {
  const layer = state.graphics[group];
  const graphic = layer?.graphics?.getItemAt(index % Math.max(layer.graphics.length, 1));
  if (graphic && state.view) state.view.goTo({ target: graphic, zoom: 14 }, { duration: 700 }).catch(() => {});
}

function setUserDisplay(user) {
  const label = document.querySelector("#userLabel");
  const initials = document.querySelector("#userInitials");
  if (!user) {
    label.textContent = "Sign in";
    initials.textContent = "AG";
    state.signedIn = false;
    return;
  }
  const displayName = user.fullName || user.username;
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  initials.textContent = (words.length > 1 ? `${words[0][0]}${words.at(-1)[0]}` : displayName.slice(0, 2)).toUpperCase();
  label.textContent = displayName;
  state.signedIn = true;
}

async function loadSignedInUser(Portal) {
  const portal = new Portal({ url: config.portalUrl, authMode: "immediate" });
  await portal.load();
  state.portal = portal;
  setUserDisplay(portal.user);
  toast(`Signed in as ${portal.user?.fullName || portal.user?.username}`);
}

async function initializeAuthentication() {
  if (!config.oauthAppId) return;
  try {
    const [esriConfig, OAuthInfo, IdentityManager, Portal] = await Promise.all([
      $arcgis.import("@arcgis/core/config.js"),
      $arcgis.import("@arcgis/core/identity/OAuthInfo.js"),
      $arcgis.import("@arcgis/core/identity/IdentityManager.js"),
      $arcgis.import("@arcgis/core/portal/Portal.js")
    ]);
    esriConfig.portalUrl = config.portalUrl;
    IdentityManager.registerOAuthInfos([new OAuthInfo({ appId: config.oauthAppId, portalUrl: config.portalUrl, popup: false })]);
    state.identityManager = IdentityManager;
    state.Portal = Portal;
    try {
      await IdentityManager.checkSignInStatus(`${config.portalUrl}/sharing`);
      await loadSignedInUser(Portal);
    } catch {
      setUserDisplay(null);
    }
  } catch (error) {
    console.error("ArcGIS OAuth initialization failed", error);
    setUserDisplay(null);
    toast("ArcGIS sign-in could not be initialized");
  }
}

async function handleUserAction() {
  if (!state.identityManager) {
    toast("ArcGIS authentication is still initializing");
    return;
  }
  if (state.signedIn) {
    const username = state.portal?.user?.username || "this account";
    if (window.confirm(`Sign out ${username}?`)) {
      state.identityManager.destroyCredentials();
      window.location.reload();
    }
    return;
  }
  try {
    await state.identityManager.getCredential(`${config.portalUrl}/sharing`);
    await loadSignedInUser(state.Portal);
  } catch (error) {
    if (error?.name !== "identity-manager:not-authorized") console.error("ArcGIS sign-in failed", error);
    toast("ArcGIS sign-in was not completed");
  }
}

async function initializeMap() {
  try {
    const [Map, MapView, GraphicsLayer, Graphic, Point, Polygon, Polyline] = await Promise.all([
      $arcgis.import("@arcgis/core/Map.js"),
      $arcgis.import("@arcgis/core/views/MapView.js"),
      $arcgis.import("@arcgis/core/layers/GraphicsLayer.js"),
      $arcgis.import("@arcgis/core/Graphic.js"),
      $arcgis.import("@arcgis/core/geometry/Point.js"),
      $arcgis.import("@arcgis/core/geometry/Polygon.js"),
      $arcgis.import("@arcgis/core/geometry/Polyline.js")
    ]);

    const map = new Map({ basemap: config.map.basemap });
    const view = new MapView({ container: "mapView", map, center: config.map.center, zoom: config.map.zoom, constraints: { snapToZoom: false }, popup: { dockEnabled: true, dockOptions: { position: "bottom-right", buttonEnabled: false } } });
    state.map = map; state.view = view;
    window.__esriMap = map; window.__esriView = view; window.__app = { config, state };

    const defs = [
      ["aoi", "Mission area"], ["perimeter", "Incident perimeter"], ["tracks", "Recent tracks"], ["members", "Mission members"], ["tasks", "Open tasks"], ["reports", "Field reports"], ["roads", "Road restrictions"]
    ];
    defs.forEach(([id, title]) => state.graphics[id] = new GraphicsLayer({ id, title }));
    map.addMany(defs.map(([id]) => state.graphics[id]));
    window.__esriLayers = Object.fromEntries(defs.map(([id, title]) => [title, state.graphics[id]]));

    const aoi = new Graphic({ geometry: new Polygon({ rings: [[[-117.42,33.90],[-116.96,33.90],[-116.96,34.23],[-117.42,34.23],[-117.42,33.90]]], spatialReference: { wkid: 4326 } }), symbol: { type: "simple-fill", color: [189,140,255,.06], outline: { color: [189,140,255,.85], width: 2, style: "dash" } }, attributes: { name: "Mission Area" }, popupTemplate: { title: "{name}", content: "Operational area for Wildland Mutual Aid 24-07" } });
    state.graphics.aoi.add(aoi);

    const perimeter = new Graphic({ geometry: new Polygon({ rings: [[[-117.26,34.00],[-117.17,33.98],[-117.10,34.04],[-117.13,34.12],[-117.23,34.14],[-117.29,34.08],[-117.26,34.00]]], spatialReference: { wkid: 4326 } }), symbol: { type: "simple-fill", color: [255,70,100,.13], outline: { color: [255,90,70,.95], width: 2 } }, attributes: { name: "Incident Perimeter", acres: "8,420" }, popupTemplate: { title: "{name}", content: "Current planning estimate: {acres} acres" } });
    state.graphics.perimeter.add(perimeter);

    const trackSets = [
      [[-117.33,34.02],[-117.29,34.05],[-117.25,34.08],[-117.20,34.10]],
      [[-117.08,34.00],[-117.11,34.04],[-117.14,34.07],[-117.16,34.09]]
    ];
    trackSets.forEach((path, i) => state.graphics.tracks.add(new Graphic({ geometry: new Polyline({ paths: [path], spatialReference: { wkid: 4326 } }), symbol: { type: "simple-line", color: [54,179,126,.9], width: 2.5, style: i ? "dash" : "solid" } })));

    const memberPoints = [[-117.20,34.10,"Operations Alpha"],[-117.16,34.09,"Engine 24"],[-117.28,34.02,"Evacuation Group"],[-117.05,34.12,"Logistics"],[-117.34,34.08,"Command"],[-117.12,33.98,"Medic 2"]];
    memberPoints.forEach(([x,y,name], i) => state.graphics.members.add(new Graphic({ geometry: new Point({ longitude: x, latitude: y }), symbol: { type: "simple-marker", color: [77,163,255,.95], size: 11, outline: { color: "white", width: 1.5 } }, attributes: { name, status: i === 5 ? "Stale" : "Online", updated: i === 5 ? "5 minutes ago" : "Just now" }, popupTemplate: { title: "{name}", content: "Status: {status}<br>Updated: {updated}" } })));

    const taskPoints = [[-117.30,34.10,"Establish traffic control"],[-117.07,34.06,"Confirm shelter capacity"],[-117.18,34.16,"Deploy portable repeater"],[-117.22,33.96,"Inspect Division A access"],[-117.37,34.00,"Prepare evening briefing"]];
    taskPoints.forEach(([x,y,title], i) => state.graphics.tasks.add(new Graphic({ geometry: new Point({ longitude: x, latitude: y }), symbol: { type: "simple-marker", style: "diamond", color: i === 0 ? [255,70,100,.96] : [242,169,0,.96], size: 13, outline: { color: [7,24,36,1], width: 2 } }, attributes: { title, priority: tasks[i]?.priority || "Routine", status: tasks[i]?.status || "Assigned" }, popupTemplate: { title: "Task: {title}", content: "Priority: {priority}<br>Status: {status}" } })));

    const reportPoints = [[-117.21,34.07,"Fire behavior observation"],[-117.09,34.13,"Evacuation route assessment"],[-117.31,33.97,"Staging area status"],[-117.15,34.03,"Medical branch summary"],[-117.25,34.17,"Air operations summary"]];
    reportPoints.forEach(([x,y,title], i) => state.graphics.reports.add(new Graphic({ geometry: new Point({ longitude: x, latitude: y }), symbol: { type: "simple-marker", style: "triangle", color: [255,70,100,.95], size: 12, outline: { color: "white", width: 1 } }, attributes: { title, author: reports[i]?.author || "Field User" }, popupTemplate: { title: "Report: {title}", content: "Submitted by {author}" } })));

    await view.when();
    toast("ArcGIS operational map ready");
  } catch (error) {
    console.error(error);
    document.querySelector("#mapView").innerHTML = `<div style="display:grid;place-items:center;height:100%;padding:2rem;text-align:center;color:#afc3cf"><div><h2 style="color:#f2a900">Map temporarily unavailable</h2><p>The operational interface remains available. Check ArcGIS SDK and basemap access.</p></div></div>`;
  }
}

function wireInterface() {
  document.querySelectorAll("[data-left-tab]").forEach(button => button.addEventListener("click", () => switchTab("left", button.dataset.leftTab)));
  document.querySelectorAll("[data-right-tab]").forEach(button => button.addEventListener("click", () => switchTab("right", button.dataset.rightTab)));
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
    state.missionFilter = button.dataset.filter;
    button.parentElement.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button));
    renderMissions();
  }));
  document.querySelector("#missionSearch").addEventListener("input", event => { state.missionSearch = event.target.value.trim().toLowerCase(); renderMissions(); });
  document.querySelector("#createMissionButton").addEventListener("click", () => openDialog("mission"));
  document.querySelector("#newTaskButton").addEventListener("click", () => openDialog("task"));
  document.querySelector("#newReportButton").addEventListener("click", () => openDialog("report"));
  document.querySelector("#addTeamButton").addEventListener("click", () => toast("Team editor is ready for the ArcGIS group and membership service adapter."));
  document.querySelector("#settingsButton").addEventListener("click", () => toggleSettings(true));
  document.querySelector("#closeSettings").addEventListener("click", () => toggleSettings(false));
  document.querySelector("#backdrop").addEventListener("click", () => toggleSettings(false));
  document.querySelector("#notificationsButton").addEventListener("click", () => toast("7 operational notifications · 2 require acknowledgement"));
  document.querySelector("#userButton").addEventListener("click", handleUserAction);
  document.querySelector("#feedFilter").addEventListener("click", () => toast("Feed filter: showing all live operational events"));
  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b === button));
    if (button.dataset.view === "review") {
      state.reviewMode = true; document.querySelector("#timeModeLabel").textContent = "After-action review"; document.querySelector("#timeRangeLabel").textContent = "Operational period · 08:00–14:30"; document.querySelector("#timeSlider").value = 68; toast("After-action review mode enabled");
    } else if (button.dataset.view === "planning") {
      openDialog("mission");
    } else {
      document.querySelector("#liveButton").click();
    }
  }));
  document.querySelectorAll(".map-tool").forEach(button => button.addEventListener("click", () => { document.querySelectorAll(".map-tool").forEach(b => b.classList.toggle("active", b === button)); toast(`${button.title} tool selected`); }));
  document.querySelector("#timeSlider").addEventListener("input", event => { state.reviewMode = event.target.value < 100; document.querySelector("#timeModeLabel").textContent = state.reviewMode ? "After-action review" : "Live operational picture"; document.querySelector("#timeRangeLabel").textContent = state.reviewMode ? `Timeline position ${event.target.value}%` : "Last update: just now"; });
  document.querySelector("#liveButton").addEventListener("click", () => { state.reviewMode = false; document.querySelector("#timeSlider").value = 100; document.querySelector("#timeModeLabel").textContent = "Live operational picture"; document.querySelector("#timeRangeLabel").textContent = "Last update: just now"; document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === "operations")); toast("Returned to live operations"); });
  document.querySelector("#playButton").addEventListener("click", event => { event.target.textContent = event.target.textContent === "▶" ? "❚❚" : "▶"; toast("Mission timeline playback toggled"); });
  document.querySelector("#chatForm").addEventListener("submit", event => { event.preventDefault(); const input = document.querySelector("#chatInput"); if (!input.value.trim()) return; chat.push({ initials: "MO", name: "Mission Operator", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: input.value.trim() }); input.value = ""; renderChat(); document.querySelector("#chatList").lastElementChild?.scrollIntoView({ behavior: "smooth" }); toast("Message stored in demo communications feed"); });
  document.querySelector("#dialogSubmit").addEventListener("click", event => { event.preventDefault(); const dialog = document.querySelector("#editorDialog"); const type = dialog.dataset.type; dialog.close(); toast(type === "mission" ? "Draft mission created in demo mode" : type === "task" ? "Workflow-linked task created in demo mode" : "Mission report submitted in demo mode"); });
}

renderMissions();
renderTeams();
renderLayers();
renderActivity();
renderTasks();
renderReports();
renderChat();
wireInterface();
initializeAuthentication();
initializeMap();

const appState = {
    map: null,
    baseEdgeLayers: [],
    nodeMarkers: new Map(),
    routeLayersGroup: null,
    courierMarker: null,
    courierAnimFrame: null,
    isCourierRunning: false,
    startNodeId: null,
    destinationIds: [],
    selectedMode: "in-order",
    activeRoutePlan: null
};

document.addEventListener("DOMContentLoaded", () => {
    initStarfield();
    initWorkspaceNavigation();
    initMap();
    initLocationSearch();
    initControlEvents();
    populateNodeSelects();
    renderAdjacencyList();
    runTraversalSimulation();
    renderShortestPathTree();
    renderDijkstraTable();
});

function initStarfield() {
    const starfield = document.getElementById("starfield");
    if (!starfield) return;

    const starCount = 95;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < starCount; i += 1) {
        const star = document.createElement("span");
        star.className = "star";

        const size = (Math.random() * 2.2 + 1.2).toFixed(2);
        const top = (Math.random() * 100).toFixed(2);
        const left = (Math.random() * 100).toFixed(2);
        const duration = (Math.random() * 3.8 + 2.6).toFixed(2);
        const delay = (Math.random() * 4.5).toFixed(2);

        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.top = `${top}%`;
        star.style.left = `${left}%`;
        star.style.setProperty("--twinkle-duration", `${duration}s`);
        star.style.setProperty("--twinkle-delay", `${delay}s`);

        fragment.appendChild(star);
    }

    starfield.appendChild(fragment);
}

function initWorkspaceNavigation() {
    const navButtons = document.querySelectorAll(".pill-nav");
    const backButtons = document.querySelectorAll(".btn-back-map");
    const toggleExploreBtn = document.getElementById("btn-toggle-explore");
    const exploreBody = document.getElementById("explore-body");
    const exploreChevron = document.getElementById("explore-chevron");

    navButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetView = btn.getAttribute("data-view");
            switchWorkspaceView(targetView);
        });
    });

    backButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            switchWorkspaceView("view-map");
        });
    });

    if (toggleExploreBtn && exploreBody && exploreChevron) {
        toggleExploreBtn.addEventListener("click", () => {
            const isHidden = exploreBody.classList.toggle("hidden");
            toggleExploreBtn.setAttribute("aria-expanded", String(!isHidden));
            exploreChevron.textContent = isHidden ? "▼" : "▲";
        });
    }
}

function switchWorkspaceView(viewId) {
    const views = document.querySelectorAll(".workspace-view");
    const navButtons = document.querySelectorAll(".pill-nav");

    views.forEach((view) => view.classList.remove("active"));
    navButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-view") === viewId);
    });

    const target = document.getElementById(viewId);
    if (target) {
        target.classList.add("active");
    }

    if (viewId === "view-map" && appState.map) {
        setTimeout(() => {
            appState.map.invalidateSize();
        }, 60);
    }
}

function initMap() {
    appState.map = L.map("map", {
        center: [-7.2795, 112.7915],
        zoom: 14,
        zoomControl: false
    });

    L.control.zoom({ position: "bottomright" }).addTo(appState.map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(appState.map);

    appState.routeLayersGroup = L.layerGroup().addTo(appState.map);

    GRAPH_EDGES.forEach((edge) => {
        const fromNode = roadGraph.getNode(edge.from);
        const toNode = roadGraph.getNode(edge.to);
        if (!fromNode || !toNode) return;

        const line = L.polyline(
            [
                [fromNode.lat, fromNode.lng],
                [toNode.lat, toNode.lng]
            ],
            {
                color: "#3b82f6",
                weight: 3,
                opacity: 0.36
            }
        ).addTo(appState.map);

        line.bindTooltip(`${edge.roadName} (${edge.weight} m)`, {
            sticky: true,
            className: "poi-tooltip"
        });

        appState.baseEdgeLayers.push(line);
    });

    roadGraph.getAllNodes().forEach((node) => {
        const marker = L.marker([node.lat, node.lng], {
            icon: createDefaultNodeIcon(node),
            keyboard: true
        }).addTo(appState.map);

        marker.bindTooltip(`${node.id} • ${node.name}`, {
            direction: "top",
            offset: [0, -10],
            className: "poi-tooltip"
        });

        marker.on("click", () => handleNodeSelection(node.id));
        appState.nodeMarkers.set(node.id, marker);
    });

    updateControlState();
}

function initLocationSearch() {
    const input = document.getElementById("location-search");
    const dropdown = document.getElementById("search-results-dropdown");
    if (!input || !dropdown) return;

    const renderDropdown = (query) => {
        const q = query.trim().toLowerCase();
        const matches = roadGraph.getAllNodes().filter((node) => {
            if (!q) return true;
            return (
                node.name.toLowerCase().includes(q) ||
                node.area.toLowerCase().includes(q) ||
                node.id.toLowerCase().includes(q)
            );
        });

        if (matches.length === 0) {
            dropdown.innerHTML = `<div class="search-option" style="cursor:default;color:var(--text-muted);">Lokasi tidak ditemukan</div>`;
        } else {
            dropdown.innerHTML = matches
                .slice(0, 8)
                .map(
                    (node) => `
                        <button type="button" class="search-option" data-node-id="${node.id}">
                            <span>${escapeHtml(node.name)}</span>
                            <small>${node.id}</small>
                        </button>
                    `
                )
                .join("");

            dropdown.querySelectorAll(".search-option[data-node-id]").forEach((optBtn) => {
                optBtn.addEventListener("click", () => {
                    const nodeId = optBtn.getAttribute("data-node-id");
                    handleNodeSelection(nodeId);
                    input.value = "";
                    dropdown.classList.add("hidden");
                });
            });
        }

        dropdown.classList.remove("hidden");
    };

    input.addEventListener("focus", () => renderDropdown(input.value));
    input.addEventListener("input", () => renderDropdown(input.value));

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".search-box-wrap")) {
            dropdown.classList.add("hidden");
        }
    });
}

function createDefaultNodeIcon(node) {
    return L.divIcon({
        className: "custom-div-icon",
        html: `<div class="node-dot-marker" title="${node.id} - ${node.name}"></div>`,
        iconSize: [15, 15],
        iconAnchor: [7.5, 7.5]
    });
}

function createMoonIcon() {
    const svg = `
        <div class="moon-start-marker" title="Titik Awal (Bulan)">
            <svg viewBox="0 0 40 40" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="startMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#f8fafc" />
                        <stop offset="55%" stop-color="#bae6fd" />
                        <stop offset="100%" stop-color="#38bdf8" />
                    </linearGradient>
                </defs>
                <circle cx="20" cy="20" r="16" fill="rgba(13,21,48,0.88)" stroke="#38bdf8" stroke-width="2" />
                <path d="M24.5 9.5C18.8 10.6 14.8 15.6 15.2 21.4C15.6 26.8 19.7 30.8 25.1 31.3C21 32.3 16.5 30.8 13.7 27.3C10.5 23.3 10.7 17.4 14.3 13.4C17 10.4 20.8 9 24.5 9.5Z" fill="url(#startMoonGrad)" />
            </svg>
        </div>
    `;
    return L.divIcon({
        className: "custom-div-icon",
        html: svg,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
}

function createStarIcon(orderNumber) {
    const svg = `
        <div class="star-dest-marker" title="Tujuan #${orderNumber}">
            <svg viewBox="0 0 44 44" width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="starGrad-${orderNumber}" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#e0f2fe" />
                        <stop offset="50%" stop-color="#38bdf8" />
                        <stop offset="100%" stop-color="#3b82f6" />
                    </linearGradient>
                </defs>
                <polygon
                    points="22,3 27.4,14.8 40.4,16.4 30.8,25.3 33.4,38.2 22,31.8 10.6,38.2 13.2,25.3 3.6,16.4 16.6,14.8"
                    fill="url(#starGrad-${orderNumber})"
                    stroke="#050814"
                    stroke-width="1.8"
                    stroke-linejoin="round"
                />
            </svg>
            <span class="star-dest-number">${orderNumber}</span>
        </div>
    `;
    return L.divIcon({
        className: "custom-div-icon",
        html: svg,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
}

function handleNodeSelection(nodeId) {
    stopCourierAnimation();

    if (!appState.startNodeId) {
        appState.startNodeId = nodeId;
    } else if (appState.startNodeId === nodeId) {
        setStatusBadge("Titik Awal tidak dapat dipilih ulang sebagai tujuan. Klik Reset untuk mengganti.");
        return;
    } else {
        const existingIndex = appState.destinationIds.indexOf(nodeId);
        if (existingIndex !== -1) {
            appState.destinationIds.splice(existingIndex, 1);
        } else {
            if (appState.destinationIds.length >= 6) {
                setStatusBadge("Maksimal 6 titik tujuan sudah tercapai. Tekan Hitung Rute atau hapus salah satu.");
                return;
            }
            appState.destinationIds.push(nodeId);
        }
    }

    clearRouteOverlay();
    appState.activeRoutePlan = null;
    hideResultsPanel();
    refreshMapMarkers();
    updateControlState();
    syncAnalysisSelectsWithSelection();
}

function removeDestination(destId) {
    const idx = appState.destinationIds.indexOf(destId);
    if (idx === -1) return;

    stopCourierAnimation();
    appState.destinationIds.splice(idx, 1);
    appState.activeRoutePlan = null;
    clearRouteOverlay();
    hideResultsPanel();
    refreshMapMarkers();
    updateControlState();
    syncAnalysisSelectsWithSelection();
}

function refreshMapMarkers() {
    roadGraph.getAllNodes().forEach((node) => {
        const marker = appState.nodeMarkers.get(node.id);
        if (!marker) return;

        if (node.id === appState.startNodeId) {
            marker.setIcon(createMoonIcon());
            marker.setZIndexOffset(500);
        } else {
            const destIdx = appState.destinationIds.indexOf(node.id);
            if (destIdx !== -1) {
                marker.setIcon(createStarIcon(destIdx + 1));
                marker.setZIndexOffset(400 + destIdx);
            } else {
                marker.setIcon(createDefaultNodeIcon(node));
                marker.setZIndexOffset(0);
            }
        }
    });
}

function initControlEvents() {
    const modeButtons = document.querySelectorAll(".pill-toggle[data-mode]");
    modeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            appState.selectedMode = btn.getAttribute("data-mode");
            modeButtons.forEach((item) => item.classList.remove("active"));
            btn.classList.add("active");

            // Jika titik sudah lengkap (awal + minimal 2 tujuan), langsung hitung rute mode tersebut
            if (appState.startNodeId && appState.destinationIds.length >= 2) {
                calculateSelectedModeRoute();
            }
        });
    });

    document.getElementById("btn-calculate").addEventListener("click", calculateSelectedModeRoute);
    document.getElementById("btn-reset").addEventListener("click", resetSelection);
    document.getElementById("btn-compare").addEventListener("click", handleCompareRoutes);
    document.getElementById("btn-animate").addEventListener("click", startCourierAnimation);
    document.getElementById("btn-stop-courier").addEventListener("click", stopCourierAnimation);

    document.getElementById("btn-run-traversal").addEventListener("click", runTraversalSimulation);
    document.getElementById("btn-build-tree").addEventListener("click", renderShortestPathTree);
    document.getElementById("btn-run-dijkstra-table").addEventListener("click", renderDijkstraTable);
}

function calculateSelectedModeRoute() {
    if (!appState.startNodeId || appState.destinationIds.length < 2) return;

    switchWorkspaceView("view-map");
    if (appState.selectedMode === "greedy") {
        handleGreedyRoute();
    } else {
        handleInOrderRoute();
    }
}

function resetSelection() {
    stopCourierAnimation();
    appState.startNodeId = null;
    appState.destinationIds = [];
    appState.activeRoutePlan = null;

    clearRouteOverlay();
    hideResultsPanel();
    refreshMapMarkers();
    updateControlState();
    syncAnalysisSelectsWithSelection();
}

function updateControlState() {
    const destCount = appState.destinationIds.length;
    const isReady = Boolean(appState.startNodeId) && destCount >= 2 && destCount <= 6;

    document.getElementById("btn-calculate").disabled = !isReady;
    document.getElementById("btn-compare").disabled = !isReady;
    document.getElementById("btn-animate").disabled = !appState.activeRoutePlan;

    const counterEl = document.getElementById("stops-counter");
    if (counterEl) {
        counterEl.textContent = `${destCount}/6 tujuan`;
    }

    const helperEl = document.getElementById("mode-helper-hint");
    if (helperEl) {
        if (!isReady) {
            helperEl.textContent = "Pilih 1 titik awal & 2–6 tujuan untuk menghitung rute.";
            helperEl.classList.remove("hidden");
        } else if (!appState.activeRoutePlan) {
            helperEl.textContent = "Klik Hitung Rute atau Bandingkan Rute untuk melihat jalur.";
            helperEl.classList.remove("hidden");
        } else {
            helperEl.classList.add("hidden");
        }
    }

    if (!appState.startNodeId) {
        setStatusBadge("Klik simpul di peta untuk menentukan Titik Awal");
    } else if (destCount < 2) {
        setStatusBadge(`Pilih minimal ${2 - destCount} titik tujuan lagi (2–6 tujuan)`);
    } else {
        setStatusBadge(`Siap! 1 Titik Awal & ${destCount} Titik Tujuan terpilih`);
    }

    renderSelectedStopsBox();
}

function syncAnalysisSelectsWithSelection() {
    if (!appState.startNodeId) return;

    const graphStart = document.getElementById("graph-start-select");
    const treeStart = document.getElementById("tree-start-select");
    const dijkstraStart = document.getElementById("dijkstra-start-select");
    const dijkstraEnd = document.getElementById("dijkstra-end-select");

    if (graphStart) graphStart.value = appState.startNodeId;
    if (treeStart) treeStart.value = appState.startNodeId;
    if (dijkstraStart) dijkstraStart.value = appState.startNodeId;

    if (dijkstraEnd && appState.destinationIds.length > 0) {
        dijkstraEnd.value = appState.destinationIds[appState.destinationIds.length - 1];
    }

    runTraversalSimulation();
    renderShortestPathTree();
    renderDijkstraTable();
}

function setStatusBadge(message) {
    const badge = document.getElementById("map-status-badge");
    if (badge) {
        badge.textContent = message;
    }
}

function renderSelectedStopsBox() {
    const box = document.getElementById("selected-stops-box");
    if (!box) return;

    if (!appState.startNodeId) {
        box.innerHTML = `
            <div class="empty-stop-row">
                <span class="badge-moon-mini" aria-hidden="true">☾</span>
                <div>
                    <strong>Titik awal</strong>
                    <span>Klik titik di peta atau cari lokasi</span>
                </div>
            </div>
        `;
        return;
    }

    const startNode = roadGraph.getNode(appState.startNodeId);
    let html = `
        <div class="stop-row">
            <div class="stop-row-left">
                <span class="stop-pill start">☾ Awal</span>
                <span class="stop-label">${escapeHtml(startNode.name)}</span>
            </div>
            <span class="stop-id">${startNode.id}</span>
        </div>
    `;

    appState.destinationIds.forEach((destId, idx) => {
        const destNode = roadGraph.getNode(destId);
        html += `
            <div class="stop-row">
                <div class="stop-row-left">
                    <span class="stop-pill dest">★ #${idx + 1}</span>
                    <span class="stop-label">${escapeHtml(destNode.name)}</span>
                </div>
                <button type="button" class="stop-remove-btn" data-remove-id="${destId}" title="Hapus tujuan">×</button>
            </div>
        `;
    });

    box.innerHTML = html;

    box.querySelectorAll(".stop-remove-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            removeDestination(btn.getAttribute("data-remove-id"));
        });
    });
}

function hideResultsPanel() {
    const panel = document.getElementById("route-results-panel");
    if (panel) {
        panel.classList.add("hidden");
        panel.innerHTML = "";
    }
}

function handleInOrderRoute() {
    stopCourierAnimation();
    const plan = roadGraph.planInOrderRoute(appState.startNodeId, appState.destinationIds);
    appState.activeRoutePlan = plan;

    clearRouteOverlay();
    drawGlowingRoute(plan.fullNodePath, {
        outerColor: "#3b82f6",
        innerColor: "#38bdf8",
        coreColor: "#e0f2fe",
        fitBounds: true
    });

    updateControlState();
    renderSingleRouteResult(plan);
}

function handleGreedyRoute() {
    stopCourierAnimation();
    const plan = roadGraph.planGreedyRoute(appState.startNodeId, appState.destinationIds);
    appState.activeRoutePlan = plan;

    clearRouteOverlay();
    drawGlowingRoute(plan.fullNodePath, {
        outerColor: "#0284c7",
        innerColor: "#38bdf8",
        coreColor: "#f0f9ff",
        fitBounds: true
    });

    updateControlState();
    renderSingleRouteResult(plan);
}

function handleCompareRoutes() {
    stopCourierAnimation();
    switchWorkspaceView("view-map");

    const inOrderPlan = roadGraph.planInOrderRoute(appState.startNodeId, appState.destinationIds);
    const greedyPlan = roadGraph.planGreedyRoute(appState.startNodeId, appState.destinationIds);

    appState.activeRoutePlan =
        greedyPlan.totalDistance <= inOrderPlan.totalDistance ? greedyPlan : inOrderPlan;

    clearRouteOverlay();

    drawGlowingRoute(inOrderPlan.fullNodePath, {
        outerColor: "#6366f1",
        innerColor: "#818cf8",
        coreColor: "#e0e7ff",
        dashArray: "9 8",
        fitBounds: false
    });

    drawGlowingRoute(greedyPlan.fullNodePath, {
        outerColor: "#2563eb",
        innerColor: "#38bdf8",
        coreColor: "#f0f9ff",
        fitBounds: true
    });

    updateControlState();
    renderCompareResult(inOrderPlan, greedyPlan);
}

function clearRouteOverlay() {
    if (appState.routeLayersGroup) {
        appState.routeLayersGroup.clearLayers();
    }
}

function drawGlowingRoute(nodeIds, options = {}) {
    if (!nodeIds || nodeIds.length < 2 || !appState.routeLayersGroup) return;

    const latLngs = nodeIds
        .map((id) => roadGraph.getNode(id))
        .filter(Boolean)
        .map((node) => [node.lat, node.lng]);

    if (latLngs.length < 2) return;

    const outerColor = options.outerColor || "#3b82f6";
    const innerColor = options.innerColor || "#38bdf8";
    const coreColor = options.coreColor || "#e0f2fe";
    const dashArray = options.dashArray || null;

    L.polyline(latLngs, {
        color: outerColor,
        weight: 13,
        opacity: 0.28,
        lineJoin: "round",
        lineCap: "round",
        dashArray
    }).addTo(appState.routeLayersGroup);

    L.polyline(latLngs, {
        color: innerColor,
        weight: 7,
        opacity: 0.72,
        lineJoin: "round",
        lineCap: "round",
        dashArray
    }).addTo(appState.routeLayersGroup);

    const coreLine = L.polyline(latLngs, {
        color: coreColor,
        weight: 2.8,
        opacity: 0.96,
        lineJoin: "round",
        lineCap: "round",
        dashArray
    }).addTo(appState.routeLayersGroup);

    if (options.fitBounds) {
        appState.map.fitBounds(coreLine.getBounds(), { padding: [48, 48] });
    }
}

function renderSingleRouteResult(plan) {
    const panel = document.getElementById("route-results-panel");
    if (!panel) return;

    panel.classList.remove("hidden");
    panel.innerHTML = `
        <div class="result-summary-box">
            <div class="result-mode-tag">Mode ${escapeHtml(plan.mode)}</div>
            <div class="result-total-dist">${formatDistance(plan.totalDistance)}</div>
            <div class="result-sub">${plan.legs.length} segmen tujuan • ${plan.allEdges.length} ruas jalan</div>
        </div>

        <div class="visit-flow">${buildVisitOrderHtml(plan.visitOrder)}</div>

        ${buildSegmentsHtml(plan.legs)}
    `;
}

function renderCompareResult(inOrderPlan, greedyPlan) {
    const panel = document.getElementById("route-results-panel");
    if (!panel) return;

    const diff = inOrderPlan.totalDistance - greedyPlan.totalDistance;
    const greedyBetter = diff > 0;
    const equalDistance = diff === 0;
    const percentSaved =
        inOrderPlan.totalDistance > 0
            ? ((Math.abs(diff) / inOrderPlan.totalDistance) * 100).toFixed(1)
            : "0.0";

    let summaryText = "";
    if (equalDistance) {
        summaryText = "Kedua mode memiliki total jarak tempuh yang sama.";
    } else if (greedyBetter) {
        summaryText = `Otomatis (Greedy) lebih hemat <strong>${formatDistance(diff)}</strong> (${percentSaved}%).`;
    } else {
        summaryText = `Sesuai Urutan lebih hemat <strong>${formatDistance(Math.abs(diff))}</strong> (${percentSaved}%).`;
    }

    panel.classList.remove("hidden");
    panel.innerHTML = `
        <div class="compare-box">
            <div class="compare-banner">
                <div>${summaryText}</div>
                <div style="margin-top:0.25rem;font-size:0.72rem;color:#bae6fd;">
                    Garis solid = Greedy • Garis putus = Sesuai Urutan
                </div>
            </div>

            <div class="compare-mini-grid">
                <div class="compare-mini-card ${!greedyBetter && !equalDistance ? "winner" : ""}">
                    <div class="result-mode-tag">Sesuai Urutan</div>
                    <div style="font-size:0.95rem;font-weight:800;color:#ffffff;">${formatDistance(inOrderPlan.totalDistance)}</div>
                    <div style="font-size:0.72rem;color:#b7c9e8;">${inOrderPlan.visitOrder.join(" → ")}</div>
                </div>
                <div class="compare-mini-card ${greedyBetter || equalDistance ? "winner" : ""}">
                    <div class="result-mode-tag">Otomatis (Greedy)</div>
                    <div style="font-size:0.95rem;font-weight:800;color:#ffffff;">${formatDistance(greedyPlan.totalDistance)}</div>
                    <div style="font-size:0.72rem;color:#b7c9e8;">${greedyPlan.visitOrder.join(" → ")}</div>
                </div>
            </div>
        </div>

        <div style="font-size:0.75rem;font-weight:700;color:var(--accent-cyan);margin-top:0.2rem;">Rincian Ruas — Otomatis (Greedy)</div>
        ${buildSegmentsHtml(greedyPlan.legs)}

        <div style="font-size:0.75rem;font-weight:700;color:#c7d2fe;margin-top:0.2rem;">Rincian Ruas — Sesuai Urutan</div>
        ${buildSegmentsHtml(inOrderPlan.legs)}
    `;
}

function buildVisitOrderHtml(visitOrder) {
    return visitOrder
        .map((id, idx) => {
            const node = roadGraph.getNode(id);
            const prefix = idx === 0 ? "☾ " : "★ ";
            const chip = `<span class="visit-chip">${prefix}${id} (${escapeHtml(node ? node.name : id)})</span>`;
            return idx < visitOrder.length - 1
                ? `${chip}<span class="visit-arrow">→</span>`
                : chip;
        })
        .join("");
}

function buildSegmentsHtml(legs) {
    return legs
        .map((leg) => {
            const fromNode = roadGraph.getNode(leg.fromId);
            const toNode = roadGraph.getNode(leg.toId);
            const edgesHtml = leg.edgesDetail
                .map((edge) => {
                    const uNode = roadGraph.getNode(edge.from);
                    const vNode = roadGraph.getNode(edge.to);
                    return `
                        <li class="edge-detail-item">
                            <span>${edge.from} (${escapeHtml(uNode.name)}) → ${edge.to} (${escapeHtml(vNode.name)}) • <em>${escapeHtml(edge.roadName)}</em></span>
                            <span class="edge-detail-weight">${edge.weight} m</span>
                        </li>
                    `;
                })
                .join("");

            return `
                <div class="segment-card">
                    <div class="segment-head">
                        <span>Segmen ${leg.legNumber}: ${leg.fromId} → ${leg.toId} (${escapeHtml(fromNode.name)} - ${escapeHtml(toNode.name)})</span>
                        <span class="segment-dist">${formatDistance(leg.distance)}</span>
                    </div>
                    <ul class="edge-detail-list">${edgesHtml}</ul>
                </div>
            `;
        })
        .join("");
}

function startCourierAnimation() {
    if (!appState.activeRoutePlan || appState.activeRoutePlan.fullNodePath.length < 2) {
        return;
    }

    switchWorkspaceView("view-map");
    stopCourierAnimation();

    const pathNodes = appState.activeRoutePlan.fullNodePath
        .map((id) => roadGraph.getNode(id))
        .filter(Boolean);

    if (pathNodes.length < 2) return;

    const courierIcon = L.divIcon({
        className: "custom-div-icon",
        html: `<div class="courier-marker-badge" title="Kurir Navigasi">▶</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
    });

    appState.courierMarker = L.marker([pathNodes[0].lat, pathNodes[0].lng], {
        icon: courierIcon,
        zIndexOffset: 1000
    }).addTo(appState.map);

    appState.isCourierRunning = true;
    const statusBar = document.getElementById("courier-status-bar");
    const statusText = document.getElementById("courier-status-text");
    statusBar.classList.remove("hidden");

    let segmentIndex = 0;
    let segmentStartTime = null;

    const animateStep = (timestamp) => {
        if (!appState.isCourierRunning) return;

        if (segmentIndex >= pathNodes.length - 1) {
            const lastNode = pathNodes[pathNodes.length - 1];
            statusText.textContent = `Selesai! Tiba di ${lastNode.id} (${lastNode.name})`;
            appState.isCourierRunning = false;
            return;
        }

        const fromNode = pathNodes[segmentIndex];
        const toNode = pathNodes[segmentIndex + 1];
        const edge = roadGraph.getEdgeBetween(fromNode.id, toNode.id);
        const edgeWeight = edge ? edge.weight : 400;
        const durationMs = Math.max(650, Math.min(2200, edgeWeight * 1.4));

        if (segmentStartTime === null) {
            segmentStartTime = timestamp;
            statusText.textContent = `Melaju: ${fromNode.id} → ${toNode.id} (${edge ? edge.roadName : ""})`;
        }

        const elapsed = timestamp - segmentStartTime;
        const progress = Math.min(1, elapsed / durationMs);

        const lat = fromNode.lat + (toNode.lat - fromNode.lat) * progress;
        const lng = fromNode.lng + (toNode.lng - fromNode.lng) * progress;
        appState.courierMarker.setLatLng([lat, lng]);

        if (progress >= 1) {
            segmentIndex += 1;
            segmentStartTime = null;
        }

        appState.courierAnimFrame = requestAnimationFrame(animateStep);
    };

    appState.courierAnimFrame = requestAnimationFrame(animateStep);
}

function stopCourierAnimation() {
    appState.isCourierRunning = false;
    if (appState.courierAnimFrame !== null) {
        cancelAnimationFrame(appState.courierAnimFrame);
        appState.courierAnimFrame = null;
    }
    if (appState.courierMarker && appState.map) {
        appState.map.removeLayer(appState.courierMarker);
        appState.courierMarker = null;
    }
    const statusBar = document.getElementById("courier-status-bar");
    if (statusBar) {
        statusBar.classList.add("hidden");
    }
}

function populateNodeSelects() {
    const nodes = roadGraph.getAllNodes();
    const selectIds = [
        "graph-start-select",
        "tree-start-select",
        "dijkstra-start-select",
        "dijkstra-end-select"
    ];

    selectIds.forEach((selectId) => {
        const selectEl = document.getElementById(selectId);
        if (!selectEl) return;

        selectEl.innerHTML = nodes
            .map(
                (node) =>
                    `<option value="${node.id}">${node.id} — ${escapeHtml(node.name)}</option>`
            )
            .join("");
    });

    const dijkstraEnd = document.getElementById("dijkstra-end-select");
    if (dijkstraEnd) {
        dijkstraEnd.value = "N10";
    }
}

function renderAdjacencyList() {
    const container = document.getElementById("adjacency-list-container");
    const heading = document.getElementById("adjacency-list-heading");
    if (!container) return;

    if (heading) {
        heading.textContent = `Adjacency List (${roadGraph.adj.size} Simpul, ${GRAPH_EDGES.length} Sisi)`;
    }

    let html = "";
    roadGraph.adj.forEach((edgeSet, nodeId) => {
        const node = roadGraph.getNode(nodeId);
        const sortedEdges = Array.from(edgeSet).sort((a, b) =>
            a.to.localeCompare(b.to, undefined, { numeric: true })
        );

        const edgePills = sortedEdges
            .map(
                (edge) =>
                    `<span class="adj-edge-pill" title="${escapeHtml(edge.roadName)}">→ <strong>${edge.to}</strong> (${edge.weight}m)</span>`
            )
            .join("");

        html += `
            <div class="adj-row">
                <div class="adj-head">
                    <span>${nodeId} • ${escapeHtml(node.name)}</span>
                    <span class="stop-id">deg = ${edgeSet.size}</span>
                </div>
                <div class="adj-edges">${edgePills}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function runTraversalSimulation() {
    const startSelect = document.getElementById("graph-start-select");
    const startId = startSelect ? startSelect.value : "N1";

    const bfsResult = roadGraph.bfs(startId);
    const dfsResult = roadGraph.dfs(startId);

    renderTraversalPanel("bfs", bfsResult, "Queue");
    renderTraversalPanel("dfs", dfsResult, "Stack");
}

function renderTraversalPanel(type, result, structName) {
    const orderBox = document.getElementById(`${type}-order-box`);
    const stepsContainer = document.getElementById(`${type}-steps-container`);
    if (!orderBox || !stepsContainer) return;

    const orderHtml = result.order
        .map((id, idx) => `<span class="visit-chip">${idx + 1}. ${id}</span>`)
        .join('<span class="visit-arrow">→</span>');

    orderBox.innerHTML = `
        <div style="font-size:0.79rem;font-weight:700;margin-bottom:0.4rem;">Urutan Kunjungan (${result.order.length} Simpul)</div>
        <div class="visit-flow">${orderHtml}</div>
    `;

    stepsContainer.innerHTML = result.steps
        .map((step) => {
            const node = roadGraph.getNode(step.current);
            const addedList = type === "bfs" ? step.enqueued : step.pushed;
            const addedLabel =
                addedList.length > 0 ? addedList.join(", ") : "Tidak ada tetangga baru";
            const snapshotText =
                step.structureSnapshot.length > 0 ? `[${step.structureSnapshot.join(", ")}]` : "[] (kosong)";

            return `
                <div class="step-card">
                    <div class="step-card-top">
                        <span>Langkah #${step.step}: Kunjungi ${step.current}</span>
                        <span class="stop-id">${escapeHtml(node.name)}</span>
                    </div>
                    <div style="font-size:0.78rem;color:var(--text-secondary);">Masuk ${structName}: <strong>${escapeHtml(addedLabel)}</strong></div>
                    <div class="struct-badge">${structName}: ${escapeHtml(snapshotText)}</div>
                </div>
            `;
        })
        .join("");
}

function renderShortestPathTree() {
    const rootSelect = document.getElementById("tree-start-select");
    const rootId = rootSelect ? rootSelect.value : "N1";

    const spt = roadGraph.buildShortestPathTree(rootId);
    const hierarchyContainer = document.getElementById("spt-hierarchy-container");
    const edgesContainer = document.getElementById("spt-edges-container");

    if (hierarchyContainer) {
        hierarchyContainer.innerHTML = `<div class="tree-root-wrap">${renderSptNodeHtml(spt.tree, true)}</div>`;
    }

    if (edgesContainer) {
        const rowsHtml = spt.treeEdges
            .map((edge, idx) => {
                const parentNode = roadGraph.getNode(edge.parentId);
                const childNode = roadGraph.getNode(edge.childId);
                return `
                    <tr>
                        <td>${idx + 1}</td>
                        <td><strong>${edge.parentId}</strong> (${escapeHtml(parentNode.name)})</td>
                        <td><strong>${edge.childId}</strong> (${escapeHtml(childNode.name)})</td>
                        <td>${escapeHtml(edge.roadName)}</td>
                        <td style="font-family:var(--font-mono);">${edge.edgeWeight} m</td>
                        <td style="font-family:var(--font-mono);color:#38bdf8;font-weight:700;">${formatDistance(edge.cumulativeDist)}</td>
                    </tr>
                `;
            })
            .join("");

        edgesContainer.innerHTML = `
            <table class="spt-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Induk (Parent)</th>
                        <th>Anak (Child)</th>
                        <th>Nama Jalan</th>
                        <th>Bobot Sisi</th>
                        <th>Jarak Kumulatif</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        `;
    }
}

function renderSptNodeHtml(treeNode, isRoot = false) {
    const badgeText = isRoot
        ? "ROOT"
        : `+${treeNode.edgeWeight} m • ${escapeHtml(treeNode.roadName)}`;

    const childrenHtml =
        treeNode.children.length > 0
            ? `<div class="tree-branch">${treeNode.children
                  .map((child) => renderSptNodeHtml(child, false))
                  .join("")}</div>`
            : "";

    return `
        <div class="tree-node-item">
            <div class="tree-node-box">
                <div>
                    <div class="tree-node-main">
                        <span class="stop-id">${treeNode.nodeId}</span>
                        <span>${escapeHtml(treeNode.node.name)}</span>
                    </div>
                    <div class="tree-node-meta">${badgeText}</div>
                </div>
                <span class="tree-cum-dist">dist = ${formatDistance(treeNode.cumulativeDist)}</span>
            </div>
            ${childrenHtml}
        </div>
    `;
}

function renderDijkstraTable() {
    const startSelect = document.getElementById("dijkstra-start-select");
    const endSelect = document.getElementById("dijkstra-end-select");
    const startId = startSelect ? startSelect.value : "N1";
    const endId = endSelect ? endSelect.value : "N10";

    const result = roadGraph.dijkstra(startId, endId);
    const banner = document.getElementById("dijkstra-summary-banner");
    const tbody = document.getElementById("dijkstra-steps-tbody");

    if (banner) {
        banner.classList.remove("hidden");
        if (result.found) {
            const pathText = result.path
                .map((id) => `${id} (${escapeHtml(roadGraph.getNode(id).name)})`)
                .join(" → ");
            banner.innerHTML = `
                <div><strong>Lintasan Terpendek ${startId} → ${endId}:</strong> ${pathText}</div>
                <div style="margin-top:0.25rem;color:#7dd3fc;">
                    Total Jarak: <strong>${formatDistance(result.totalDistance)}</strong> • Total Iterasi Pop MinHeap: <strong>${result.steps.length}</strong>
                </div>
            `;
        } else {
            banner.innerHTML = `Tidak ditemukan lintasan dari ${startId} menuju ${endId}.`;
        }
    }

    if (!tbody) return;

    tbody.innerHTML = result.steps
        .map((step) => {
            const poppedNode = roadGraph.getNode(step.popped.nodeId);
            let rowClass = "";
            let statusNote = "";

            if (step.isStale) {
                rowClass = "row-stale";
                statusNote = `<div style="font-size:0.72rem;color:#94a3b8;margin-top:0.18rem;">Entri usang (stale) di-pop &amp; dilewati</div>`;
            } else if (step.isTargetReached) {
                rowClass = "row-target-reached";
                statusNote = `<div style="font-size:0.72rem;color:#38bdf8;font-weight:700;margin-top:0.18rem;">Tujuan ${step.popped.nodeId} tercapai (berhenti)</div>`;
            }

            const relaxHtml =
                step.relaxations.length > 0
                    ? step.relaxations
                          .map((rel) => {
                              const oldLabel = Number.isFinite(rel.oldDist) ? `${rel.oldDist}m` : "∞";
                              if (rel.updated) {
                                  return `<div class="relax-item relax-ok">${rel.to} (+${rel.weight}m): ${oldLabel} → <strong>${rel.candidateDist}m</strong></div>`;
                              }
                              return `<div class="relax-item relax-skip">${rel.to} (+${rel.weight}m): ${rel.candidateDist}m (${rel.reason}, tetap ${oldLabel})</div>`;
                          })
                          .join("")
                    : `<span style="color:var(--text-muted);">-</span>`;

            const updatesHtml =
                step.updates.length > 0
                    ? step.updates
                          .map((upd) => {
                              const oldLabel = Number.isFinite(upd.oldDist) ? `${upd.oldDist}m` : "∞";
                              return `<div><code>dist[${upd.nodeId}]</code>: ${oldLabel} → <strong>${upd.newDist}m</strong>, <code>prev[${upd.nodeId}]</code> = <strong>${upd.newPrev}</strong></div>`;
                          })
                          .join("")
                    : `<span style="color:var(--text-muted);">Tidak ada perubahan</span>`;

            const heapHtml =
                step.heapSnapshot.length > 0
                    ? `<div class="heap-chip-list">${step.heapSnapshot
                          .map((h) => `<span class="heap-chip">(${h.nodeId}: ${h.dist}m)</span>`)
                          .join("")}</div>`
                    : `<span style="color:var(--text-muted);">[] (Heap kosong)</span>`;

            return `
                <tr class="${rowClass}">
                    <td style="font-family:var(--font-mono);font-weight:700;color:#bae6fd;">#${step.iteration}</td>
                    <td>
                        <div><strong>${step.popped.nodeId}</strong> (${escapeHtml(poppedNode.name)})</div>
                        <div style="font-family:var(--font-mono);color:#38bdf8;">dist = ${step.popped.dist} m</div>
                        ${statusNote}
                    </td>
                    <td>${relaxHtml}</td>
                    <td>${updatesHtml}</td>
                    <td>${heapHtml}</td>
                </tr>
            `;
        })
        .join("");
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

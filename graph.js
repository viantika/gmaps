const GRAPH_NODES = [
    { id: "N1", name: "Bundaran ITS", area: "ITS Sukolilo", lat: -7.2757, lng: 112.7902 },
    { id: "N2", name: "Gerbang Utama ITS", area: "ITS Sukolilo", lat: -7.2776, lng: 112.7918 },
    { id: "N3", name: "Rektorat ITS", area: "Kampus ITS", lat: -7.2820, lng: 112.7945 },
    { id: "N4", name: "Perpustakaan Pusat ITS", area: "Kampus ITS", lat: -7.2810, lng: 112.7962 },
    { id: "N5", name: "Dept. Teknik Informatika ITS", area: "Kampus ITS", lat: -7.2793, lng: 112.7975 },
    { id: "N6", name: "Graha Sepuluh Nopember ITS", area: "Kampus ITS", lat: -7.2773, lng: 112.7946 },
    { id: "N7", name: "Asrama Mahasiswa ITS", area: "Kampus ITS", lat: -7.2852, lng: 112.7982 },
    { id: "N8", name: "Simpang Gebang Putih", area: "Gebang Putih", lat: -7.2862, lng: 112.7950 },
    { id: "N9", name: "Tugu Keputih", area: "Keputih", lat: -7.2912, lng: 112.8018 },
    { id: "N10", name: "Taman Harmoni Keputih", area: "Keputih", lat: -7.2954, lng: 112.8002 },
    { id: "N11", name: "Bundaran Kejawan Putih", area: "Kejawan Putih", lat: -7.2798, lng: 112.8035 },
    { id: "N12", name: "Pakuwon City / East Coast", area: "Kejawan Putih", lat: -7.2728, lng: 112.8060 },
    { id: "N13", name: "Simpang Mulyosari", area: "Mulyosari", lat: -7.2665, lng: 112.7942 },
    { id: "N14", name: "Kampus C UNAIR (MERR)", area: "Mulyorejo", lat: -7.2655, lng: 112.7832 },
    { id: "N15", name: "Galaxy Mall Surabaya", area: "Dharmahusada Timur", lat: -7.2756, lng: 112.7804 },
    { id: "N16", name: "Simpang MERR - Kertajaya", area: "Kertajaya Indah", lat: -7.2792, lng: 112.7815 },
    { id: "N17", name: "Jl. Kertajaya Indah Timur", area: "Kertajaya Indah", lat: -7.2798, lng: 112.7868 },
    { id: "N18", name: "Simpang MERR - ARH", area: "Klampis Ngasem", lat: -7.2875, lng: 112.7822 },
    { id: "N19", name: "Simpang ARH - Gebang", area: "Arief Rachman Hakim", lat: -7.2882, lng: 112.7908 },
    { id: "N20", name: "Simpang MERR - Semolowaru", area: "Semolowaru", lat: -7.2962, lng: 112.7825 }
];

const GRAPH_EDGES = [
    { from: "N1", to: "N2", weight: 310, roadName: "Jl. Raya ITS" },
    { from: "N1", to: "N13", weight: 1250, roadName: "Jl. Raya Mulyosari" },
    { from: "N1", to: "N15", weight: 1210, roadName: "Jl. Dharmahusada Indah Timur" },
    { from: "N1", to: "N17", weight: 660, roadName: "Jl. Kertajaya Indah Timur" },
    { from: "N2", to: "N6", weight: 350, roadName: "Jl. Teknik Kimia" },
    { from: "N2", to: "N3", weight: 640, roadName: "Jl. Raya ITS Selatan" },
    { from: "N2", to: "N17", weight: 680, roadName: "Jl. Kertajaya - ITS" },
    { from: "N3", to: "N4", weight: 240, roadName: "Jl. Teknik Sipil" },
    { from: "N3", to: "N8", weight: 530, roadName: "Jl. Gebang Kidul" },
    { from: "N4", to: "N5", weight: 270, roadName: "Jl. Teknik Elektro" },
    { from: "N4", to: "N7", weight: 580, roadName: "Jl. Teknik Mesin" },
    { from: "N5", to: "N6", weight: 440, roadName: "Jl. Teknik Arsitektur" },
    { from: "N5", to: "N11", weight: 740, roadName: "Jl. Kejawan Putih Tambak" },
    { from: "N6", to: "N13", weight: 1350, roadName: "Jl. Mulyosari Tengah" },
    { from: "N6", to: "N11", weight: 1140, roadName: "Jl. Raya Kejawan Putih" },
    { from: "N7", to: "N8", weight: 410, roadName: "Jl. Gebang Putih" },
    { from: "N7", to: "N9", weight: 870, roadName: "Jl. Keputih Tegal Timur" },
    { from: "N7", to: "N11", weight: 940, roadName: "Jl. Kejawan Gebang" },
    { from: "N8", to: "N19", weight: 580, roadName: "Jl. Gebang Wetan" },
    { from: "N8", to: "N9", weight: 1050, roadName: "Jl. Keputih Permai" },
    { from: "N9", to: "N10", weight: 560, roadName: "Jl. Keputih Tegal" },
    { from: "N10", to: "N20", weight: 2190, roadName: "Jl. Medokan Semampir" },
    { from: "N11", to: "N12", weight: 920, roadName: "Jl. Kejawan Putih Mutiara" },
    { from: "N12", to: "N13", weight: 1660, roadName: "Jl. Raya Laguna KJW" },
    { from: "N13", to: "N14", weight: 1360, roadName: "Jl. Mulyorejo Indah" },
    { from: "N14", to: "N15", weight: 1300, roadName: "Jl. Dr. Ir. H. Soekarno (MERR)" },
    { from: "N15", to: "N16", weight: 470, roadName: "Jl. Dr. Ir. H. Soekarno (MERR)" },
    { from: "N16", to: "N17", weight: 660, roadName: "Jl. Raya Kertajaya Indah" },
    { from: "N16", to: "N18", weight: 1040, roadName: "Jl. Dr. Ir. H. Soekarno (MERR)" },
    { from: "N17", to: "N19", weight: 1160, roadName: "Jl. Klampis Semolo" },
    { from: "N18", to: "N19", weight: 1070, roadName: "Jl. Arief Rachman Hakim" },
    { from: "N18", to: "N20", weight: 1080, roadName: "Jl. Dr. Ir. H. Soekarno (MERR)" },
    { from: "N19", to: "N20", weight: 1430, roadName: "Jl. Semolowaru Timur" }
];

class MinHeap {
    constructor() {
        this.heap = [];
    }

    size() {
        return this.heap.length;
    }

    isEmpty() {
        return this.heap.length === 0;
    }

    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }

    push(item) {
        this.heap.push(item);
        this._bubbleUp(this.heap.length - 1);
    }

    pop() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const minItem = this.heap[0];
        this.heap[0] = this.heap.pop();
        this._sinkDown(0);
        return minItem;
    }

    _bubbleUp(index) {
        let currentIndex = index;
        while (currentIndex > 0) {
            const parentIndex = Math.floor((currentIndex - 1) / 2);
            if (this._compare(this.heap[currentIndex], this.heap[parentIndex]) < 0) {
                this._swap(currentIndex, parentIndex);
                currentIndex = parentIndex;
            } else {
                break;
            }
        }
    }

    _sinkDown(index) {
        let currentIndex = index;
        const length = this.heap.length;

        while (true) {
            const leftIndex = 2 * currentIndex + 1;
            const rightIndex = 2 * currentIndex + 2;
            let smallestIndex = currentIndex;

            if (
                leftIndex < length &&
                this._compare(this.heap[leftIndex], this.heap[smallestIndex]) < 0
            ) {
                smallestIndex = leftIndex;
            }

            if (
                rightIndex < length &&
                this._compare(this.heap[rightIndex], this.heap[smallestIndex]) < 0
            ) {
                smallestIndex = rightIndex;
            }

            if (smallestIndex !== currentIndex) {
                this._swap(currentIndex, smallestIndex);
                currentIndex = smallestIndex;
            } else {
                break;
            }
        }
    }

    _compare(a, b) {
        if (a.dist !== b.dist) {
            return a.dist - b.dist;
        }
        return a.nodeId.localeCompare(b.nodeId, undefined, { numeric: true });
    }

    _swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }

    getSnapshot() {
        return [...this.heap]
            .map((item) => ({ nodeId: item.nodeId, dist: item.dist }))
            .sort((a, b) => this._compare(a, b));
    }
}

class RoadGraph {
    constructor(nodes, rawEdges) {
        this.nodesMap = new Map();
        this.adj = new Map();
        this.rawEdges = rawEdges;

        nodes.forEach((node) => {
            this.nodesMap.set(node.id, node);
            this.adj.set(node.id, new Set());
        });

        rawEdges.forEach((edge) => {
            if (this.adj.has(edge.from) && this.adj.has(edge.to)) {
                this.adj.get(edge.from).add({
                    to: edge.to,
                    weight: edge.weight,
                    roadName: edge.roadName
                });
                this.adj.get(edge.to).add({
                    to: edge.from,
                    weight: edge.weight,
                    roadName: edge.roadName
                });
            }
        });
    }

    getNode(nodeId) {
        return this.nodesMap.get(nodeId);
    }

    getAllNodes() {
        return Array.from(this.nodesMap.values());
    }

    getNeighbors(nodeId) {
        const edgeSet = this.adj.get(nodeId);
        if (!edgeSet) return [];
        return Array.from(edgeSet).sort((a, b) =>
            a.to.localeCompare(b.to, undefined, { numeric: true })
        );
    }

    getEdgeBetween(fromId, toId) {
        const edgeSet = this.adj.get(fromId);
        if (!edgeSet) return null;
        for (const edge of edgeSet) {
            if (edge.to === toId) {
                return edge;
            }
        }
        return null;
    }

    bfs(startId) {
        const visited = new Set([startId]);
        const queue = [startId];
        const order = [];
        const steps = [];
        let stepNum = 0;

        while (queue.length > 0) {
            stepNum += 1;
            const currentId = queue.shift();
            order.push(currentId);

            const added = [];
            const neighbors = this.getNeighbors(currentId);
            neighbors.forEach((edge) => {
                if (!visited.has(edge.to)) {
                    visited.add(edge.to);
                    queue.push(edge.to);
                    added.push(edge.to);
                }
            });

            steps.push({
                step: stepNum,
                current: currentId,
                enqueued: added,
                structureSnapshot: [...queue]
            });
        }

        return { order, steps };
    }

    dfs(startId) {
        const visited = new Set();
        const stack = [startId];
        const order = [];
        const steps = [];
        let stepNum = 0;

        while (stack.length > 0) {
            const currentId = stack.pop();
            if (visited.has(currentId)) {
                continue;
            }

            stepNum += 1;
            visited.add(currentId);
            order.push(currentId);

            const pushed = [];
            const neighbors = this.getNeighbors(currentId);
            for (let i = neighbors.length - 1; i >= 0; i -= 1) {
                const neighborId = neighbors[i].to;
                if (!visited.has(neighborId)) {
                    stack.push(neighborId);
                    pushed.push(neighborId);
                }
            }

            steps.push({
                step: stepNum,
                current: currentId,
                pushed: pushed.reverse(),
                structureSnapshot: [...stack]
            });
        }

        return { order, steps };
    }

    dijkstra(startId, endId = null) {
        const dist = new Map();
        const prev = new Map();
        const finalized = new Set();
        const minHeap = new MinHeap();
        const steps = [];

        this.nodesMap.forEach((_, nodeId) => {
            dist.set(nodeId, Infinity);
            prev.set(nodeId, null);
        });

        dist.set(startId, 0);
        minHeap.push({ nodeId: startId, dist: 0 });

        let iteration = 0;
        let stoppedEarly = false;

        while (!minHeap.isEmpty()) {
            const popped = minHeap.pop();
            iteration += 1;

            const u = popped.nodeId;
            const currentDist = popped.dist;

            if (currentDist > dist.get(u) || finalized.has(u)) {
                steps.push({
                    iteration,
                    popped,
                    isStale: true,
                    isTargetReached: false,
                    relaxations: [],
                    updates: [],
                    heapSnapshot: minHeap.getSnapshot()
                });
                continue;
            }

            finalized.add(u);

            if (endId && u === endId) {
                stoppedEarly = true;
                steps.push({
                    iteration,
                    popped,
                    isStale: false,
                    isTargetReached: true,
                    relaxations: [],
                    updates: [],
                    heapSnapshot: minHeap.getSnapshot()
                });
                break;
            }

            const relaxations = [];
            const updates = [];
            const neighbors = this.getNeighbors(u);

            neighbors.forEach((edge) => {
                const v = edge.to;
                const oldDist = dist.get(v);
                const candidateDist = dist.get(u) + edge.weight;

                if (finalized.has(v)) {
                    relaxations.push({
                        to: v,
                        weight: edge.weight,
                        roadName: edge.roadName,
                        oldDist,
                        candidateDist,
                        updated: false,
                        reason: "Sudah final"
                    });
                    return;
                }

                if (candidateDist < oldDist) {
                    dist.set(v, candidateDist);
                    prev.set(v, u);
                    minHeap.push({ nodeId: v, dist: candidateDist });

                    relaxations.push({
                        to: v,
                        weight: edge.weight,
                        roadName: edge.roadName,
                        oldDist,
                        candidateDist,
                        updated: true,
                        reason: "Relaksasi berhasil"
                    });

                    updates.push({
                        nodeId: v,
                        oldDist,
                        newDist: candidateDist,
                        newPrev: u
                    });
                } else {
                    relaxations.push({
                        to: v,
                        weight: edge.weight,
                        roadName: edge.roadName,
                        oldDist,
                        candidateDist,
                        updated: false,
                        reason: "Tidak lebih pendek"
                    });
                }
            });

            steps.push({
                iteration,
                popped,
                isStale: false,
                isTargetReached: false,
                relaxations,
                updates,
                heapSnapshot: minHeap.getSnapshot()
            });
        }

        let path = [];
        let edgesDetail = [];
        let totalDistance = Infinity;

        if (endId) {
            const reconstructed = this.reconstructPath(prev, startId, endId);
            path = reconstructed.nodeIds;
            edgesDetail = reconstructed.edgesDetail;
            totalDistance = dist.get(endId);
        }

        return {
            startId,
            endId,
            dist,
            prev,
            path,
            edgesDetail,
            totalDistance,
            found: endId ? Number.isFinite(totalDistance) : true,
            stoppedEarly,
            steps
        };
    }

    reconstructPath(prev, startId, endId) {
        const nodeIds = [];
        let cursor = endId;

        while (cursor !== null && cursor !== undefined) {
            nodeIds.unshift(cursor);
            if (cursor === startId) break;
            cursor = prev.get(cursor);
        }

        if (nodeIds[0] !== startId) {
            return { nodeIds: [], edgesDetail: [] };
        }

        const edgesDetail = [];
        for (let i = 0; i < nodeIds.length - 1; i += 1) {
            const u = nodeIds[i];
            const v = nodeIds[i + 1];
            const edge = this.getEdgeBetween(u, v);
            edgesDetail.push({
                from: u,
                to: v,
                weight: edge ? edge.weight : 0,
                roadName: edge ? edge.roadName : "-"
            });
        }

        return { nodeIds, edgesDetail };
    }

    buildShortestPathTree(rootId) {
        const result = this.dijkstra(rootId, null);
        const childrenMap = new Map();

        this.nodesMap.forEach((_, nodeId) => {
            childrenMap.set(nodeId, []);
        });

        const treeEdges = [];
        this.nodesMap.forEach((node, nodeId) => {
            const parentId = result.prev.get(nodeId);
            if (parentId !== null && parentId !== undefined) {
                const edge = this.getEdgeBetween(parentId, nodeId);
                const weight = edge ? edge.weight : 0;
                const roadName = edge ? edge.roadName : "-";
                const cumulativeDist = result.dist.get(nodeId);

                childrenMap.get(parentId).push({
                    nodeId,
                    edgeWeight: weight,
                    roadName,
                    cumulativeDist
                });

                treeEdges.push({
                    parentId,
                    childId: nodeId,
                    edgeWeight: weight,
                    roadName,
                    cumulativeDist
                });
            }
        });

        childrenMap.forEach((children) => {
            children.sort((a, b) => {
                if (a.cumulativeDist !== b.cumulativeDist) {
                    return a.cumulativeDist - b.cumulativeDist;
                }
                return a.nodeId.localeCompare(b.nodeId, undefined, { numeric: true });
            });
        });

        treeEdges.sort((a, b) => {
            if (a.cumulativeDist !== b.cumulativeDist) {
                return a.cumulativeDist - b.cumulativeDist;
            }
            return a.childId.localeCompare(b.childId, undefined, { numeric: true });
        });

        const buildHierarchyNode = (currentId, edgeWeight = 0, roadName = "Root") => {
            const children = childrenMap.get(currentId) || [];
            return {
                nodeId: currentId,
                node: this.getNode(currentId),
                edgeWeight,
                roadName,
                cumulativeDist: result.dist.get(currentId),
                children: children.map((child) =>
                    buildHierarchyNode(child.nodeId, child.edgeWeight, child.roadName)
                )
            };
        };

        return {
            rootId,
            tree: buildHierarchyNode(rootId),
            treeEdges,
            dist: result.dist
        };
    }

    planInOrderRoute(startId, destinationIds) {
        const stopSequence = [startId, ...destinationIds];
        return this._assembleMultiStopPlan("Sesuai Urutan", stopSequence);
    }

    planGreedyRoute(startId, destinationIds) {
        const remaining = [...destinationIds];
        const visitOrder = [startId];
        let currentId = startId;

        while (remaining.length > 0) {
            const dijkstraFromCurrent = this.dijkstra(currentId, null);

            let nearestIndex = 0;
            let nearestDist = Infinity;

            for (let i = 0; i < remaining.length; i += 1) {
                const candidateId = remaining[i];
                const candidateDist = dijkstraFromCurrent.dist.get(candidateId);
                if (candidateDist < nearestDist) {
                    nearestDist = candidateDist;
                    nearestIndex = i;
                }
            }

            const chosenId = remaining.splice(nearestIndex, 1)[0];
            visitOrder.push(chosenId);
            currentId = chosenId;
        }

        return this._assembleMultiStopPlan("Otomatis (Greedy)", visitOrder);
    }

    _assembleMultiStopPlan(modeLabel, visitOrder) {
        const legs = [];
        const fullNodePath = [];
        const allEdges = [];
        let totalDistance = 0;

        for (let i = 0; i < visitOrder.length - 1; i += 1) {
            const fromId = visitOrder[i];
            const toId = visitOrder[i + 1];
            const legDijkstra = this.dijkstra(fromId, toId);

            if (!legDijkstra.found) {
                continue;
            }

            totalDistance += legDijkstra.totalDistance;

            if (fullNodePath.length === 0) {
                fullNodePath.push(...legDijkstra.path);
            } else {
                fullNodePath.push(...legDijkstra.path.slice(1));
            }

            legDijkstra.edgesDetail.forEach((edge) => {
                allEdges.push({
                    ...edge,
                    legIndex: i + 1
                });
            });

            legs.push({
                legNumber: i + 1,
                fromId,
                toId,
                distance: legDijkstra.totalDistance,
                path: legDijkstra.path,
                edgesDetail: legDijkstra.edgesDetail
            });
        }

        return {
            mode: modeLabel,
            visitOrder,
            legs,
            fullNodePath,
            allEdges,
            totalDistance
        };
    }
}

function formatDistance(meters) {
    if (!Number.isFinite(meters)) {
        return "∞";
    }
    if (meters >= 1000) {
        return `${meters.toLocaleString("id-ID")} m (${(meters / 1000).toFixed(2)} km)`;
    }
    return `${meters.toLocaleString("id-ID")} m`;
}

const roadGraph = new RoadGraph(GRAPH_NODES, GRAPH_EDGES);
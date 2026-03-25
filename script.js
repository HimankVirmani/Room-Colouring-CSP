// State
let rooms = [];
let colors = [];
let edges = [];
let customConstraints = [];

let roomIdCounter = 1;
let colorIdCounter = 1;
let edgeIdCounter = 1;
let ccIdCounter = 1;

// DOM Elements
const roomNameInput = document.getElementById('room-name-input');
const addRoomBtn = document.getElementById('add-room-btn');
const roomList = document.getElementById('room-list');

const colorPickerInput = document.getElementById('color-picker-input');
const colorNameInput = document.getElementById('color-name-input');
const addColorBtn = document.getElementById('add-color-btn');
const colorList = document.getElementById('color-list');

const adjRoom1Select = document.getElementById('adj-room1');
const adjRoom2Select = document.getElementById('adj-room2');
const addAdjBtn = document.getElementById('add-adj-btn');
const adjList = document.getElementById('adj-list');

const ccRoomSelect = document.getElementById('cc-room');
const ccTypeSelect = document.getElementById('cc-type');
const ccColorSelect = document.getElementById('cc-color');
const addCcBtn = document.getElementById('add-cc-btn');
const ccList = document.getElementById('cc-list');

const graphContainer = document.getElementById('graph-container');

// Event Listeners
addRoomBtn.addEventListener('click', () => {
    const name = roomNameInput.value.trim();
    if (name) {
        addRoom(name);
        roomNameInput.value = '';
    }
});

addColorBtn.addEventListener('click', () => {
    const hex = colorPickerInput.value;
    const name = colorNameInput.value.trim() || hex;
    addColor(hex, name);
    colorNameInput.value = '';
});

addAdjBtn.addEventListener('click', () => {
    const r1 = parseInt(adjRoom1Select.value);
    const r2 = parseInt(adjRoom2Select.value);
    if (!isNaN(r1) && !isNaN(r2) && r1 !== r2) {
        addEdge(r1, r2);
    } else {
        alert("Please select two different rooms to connect.");
    }
});

addCcBtn.addEventListener('click', () => {
    const roomId = parseInt(ccRoomSelect.value);
    const type = ccTypeSelect.value;
    const colorHex = ccColorSelect.value;

    if (!isNaN(roomId) && type && colorHex) {
        addCustomConstraint(roomId, type, colorHex);
    } else {
        alert("Please select a room, rule type, and color.");
    }
});

// Operations
function addRoom(name) {
    const newRoom = {
        id: roomIdCounter++,
        name,
        color: null,
        x: 60 + Math.random() * (Math.max(400, graphContainer.clientWidth) - 120),
        y: 60 + Math.random() * (Math.max(400, graphContainer.clientHeight) - 120)
    };
    rooms.push(newRoom);
    updateUI();
}

window.deleteRoom = function (id) {
    rooms = rooms.filter(r => r.id !== id);
    edges = edges.filter(e => e.room1Id !== id && e.room2Id !== id);
    customConstraints = customConstraints.filter(c => c.roomId !== id);
    updateUI();
};

function addColor(hex, name) {
    if (colors.some(c => c.hex === hex)) {
        alert("This color already exists.");
        return;
    }
    colors.push({ id: colorIdCounter++, hex, name });
    updateUI();
}

window.deleteColor = function (id) {
    const colorObj = colors.find(c => c.id === id);
    if (colorObj) {
        customConstraints = customConstraints.filter(c => c.colorHex !== colorObj.hex);
    }

    colors = colors.filter(c => c.id !== id);
    rooms.forEach(r => {
        const c = colors.find(col => col.hex === r.color);
        if (!c) r.color = null;
    });
    updateUI();
};

function addEdge(r1Id, r2Id) {
    if (edges.some(e => (e.room1Id === r1Id && e.room2Id === r2Id) || (e.room1Id === r2Id && e.room2Id === r1Id))) {
        alert("These rooms are already connected.");
        return;
    }
    edges.push({ id: edgeIdCounter++, room1Id: r1Id, room2Id: r2Id });
    updateUI();
}

window.deleteEdge = function (id) {
    edges = edges.filter(e => e.id !== id);
    updateUI();
};

function addCustomConstraint(roomId, type, colorHex) {
    if (customConstraints.some(c => c.roomId === roomId && c.type === type && c.colorHex === colorHex)) {
        alert("This rule already exists.");
        return;
    }
    if (type === 'REQUIRE' && customConstraints.some(c => c.roomId === roomId && c.type === 'REQUIRE' && c.colorHex !== colorHex)) {
        alert("This room already has a 'Must Be' rule for a different color.");
        return;
    }
    customConstraints.push({ id: ccIdCounter++, roomId, type, colorHex });
    updateUI();
}

window.deleteCustomConstraint = function (id) {
    customConstraints = customConstraints.filter(c => c.id !== id);
    updateUI();
};

// Updating UI
function updateUI() {
    renderRoomList();
    renderColorList();
    renderAdjacencySetup();
    renderAdjacencyList();
    renderCustomConstraintSetup();
    renderCustomConstraintList();
    renderGraph();
}

function renderRoomList() {
    roomList.innerHTML = '';
    rooms.forEach(room => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${room.name}</span> <button class="delete-btn" onclick="deleteRoom(${room.id})">×</button>`;
        roomList.appendChild(li);
    });
}

function renderColorList() {
    colorList.innerHTML = '';
    colors.forEach(col => {
        const chip = document.createElement('div');
        chip.className = 'color-chip';
        chip.style.backgroundColor = col.hex;
        chip.innerHTML = `${col.name} <button class="delete-btn" onclick="deleteColor(${col.id})">×</button>`;

        const rgb = parseInt(col.hex.substring(1), 16);
        const luma = 0.2126 * ((rgb >> 16) & 0xff) + 0.7152 * ((rgb >> 8) & 0xff) + 0.0722 * (rgb & 0xff);
        if (luma < 128) chip.classList.add('dark-text');

        colorList.appendChild(chip);
    });
}

function renderAdjacencySetup() {
    adjRoom1Select.innerHTML = '<option value="">Select Room 1</option>';
    adjRoom2Select.innerHTML = '<option value="">Select Room 2</option>';

    rooms.forEach(room => {
        const opt1 = document.createElement('option');
        opt1.value = room.id;
        opt1.innerText = room.name;
        adjRoom1Select.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = room.id;
        opt2.innerText = room.name;
        adjRoom2Select.appendChild(opt2);
    });
}

function renderAdjacencyList() {
    adjList.innerHTML = '';
    edges.forEach(edge => {
        const r1 = rooms.find(r => r.id === edge.room1Id);
        const r2 = rooms.find(r => r.id === edge.room2Id);
        if (!r1 || !r2) return;
        const li = document.createElement('li');
        li.innerHTML = `<span>${r1.name} ↔ ${r2.name}</span> <button class="delete-btn" onclick="deleteEdge(${edge.id})">×</button>`;
        adjList.appendChild(li);
    });
}

function renderCustomConstraintSetup() {
    ccRoomSelect.innerHTML = '<option value="">Select Room</option>';
    rooms.forEach(room => {
        const opt = document.createElement('option');
        opt.value = room.id;
        opt.innerText = room.name;
        ccRoomSelect.appendChild(opt);
    });

    ccColorSelect.innerHTML = '<option value="">Select Color</option>';
    colors.forEach(color => {
        const opt = document.createElement('option');
        opt.value = color.hex;
        opt.innerText = color.name;
        ccColorSelect.appendChild(opt);
    });
}

function renderCustomConstraintList() {
    ccList.innerHTML = '';
    customConstraints.forEach(cc => {
        const r = rooms.find(room => room.id === cc.roomId);
        const col = colors.find(c => c.hex === cc.colorHex) || { name: 'Unknown Hex' };
        if (!r) return;

        const typeStr = cc.type === 'REQUIRE' ? 'must be' : 'must <span style="color:var(--danger)">NOT</span> be';
        const li = document.createElement('li');
        li.innerHTML = `<span>${r.name} ${typeStr} <span style="background-color:${cc.colorHex}; color:#fff; padding:2px 6px; border-radius:4px; text-shadow:0 1px 2px rgba(0,0,0,0.5);">${col.name}</span></span> <button class="delete-btn" onclick="deleteCustomConstraint(${cc.id})">×</button>`;
        ccList.appendChild(li);
    });
}


// Graph Rendering
let draggedNode = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

function renderGraph() {
    graphContainer.innerHTML = '';

    edges.forEach(edge => {
        const r1 = rooms.find(r => r.id === edge.room1Id);
        const r2 = rooms.find(r => r.id === edge.room2Id);
        if (!r1 || !r2) return;

        const line = document.createElement('div');
        line.className = 'edge';
        line.id = `edge-${edge.id}`;

        const dx = r2.x - r1.x;
        const dy = r2.y - r1.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;

        line.style.width = `${length}px`;
        line.style.left = `${r1.x}px`;
        line.style.top = `${r1.y}px`;
        line.style.transform = `rotate(${angle}deg)`;

        graphContainer.appendChild(line);
    });

    rooms.forEach(room => {
        const node = document.createElement('div');
        node.className = 'node';
        node.id = `node-${room.id}`;
        node.innerText = room.name;

        node.style.left = `${room.x}px`;
        node.style.top = `${room.y}px`;

        if (room.color) {
            node.style.backgroundColor = room.color;
            const rgb = parseInt(room.color.substring(1), 16);
            const luma = 0.2126 * ((rgb >> 16) & 0xff) + 0.7152 * ((rgb >> 8) & 0xff) + 0.0722 * (rgb & 0xff);
            if (luma > 128) {
                node.style.color = '#000';
            } else {
                node.style.color = '#fff';
            }
        } else {
            node.style.backgroundColor = '#334155';
            node.style.color = '#fff';
        }

        node.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            draggedNode = room;
            const rect = graphContainer.getBoundingClientRect();
            dragOffsetX = e.clientX - rect.left - room.x;
            dragOffsetY = e.clientY - rect.top - room.y;
            e.preventDefault();
        });

        graphContainer.appendChild(node);
    });
}

document.addEventListener('mousemove', (e) => {
    if (!draggedNode) return;
    const rect = graphContainer.getBoundingClientRect();
    let newX = e.clientX - rect.left - dragOffsetX;
    let newY = e.clientY - rect.top - dragOffsetY;

    newX = Math.max(45, Math.min(newX, rect.width - 45));
    newY = Math.max(45, Math.min(newY, rect.height - 45));

    draggedNode.x = newX;
    draggedNode.y = newY;

    updateGraphPositions();
});

document.addEventListener('mouseup', () => {
    draggedNode = null;
});

function updateGraphPositions() {
    edges.forEach(edge => {
        const r1 = rooms.find(r => r.id === edge.room1Id);
        const r2 = rooms.find(r => r.id === edge.room2Id);
        if (!r1 || !r2) return;

        const line = document.getElementById(`edge-${edge.id}`);
        if (!line) return;

        const dx = r2.x - r1.x;
        const dy = r2.y - r1.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;

        line.style.width = `${length}px`;
        line.style.left = `${r1.x}px`;
        line.style.top = `${r1.y}px`;
        line.style.transform = `rotate(${angle}deg)`;
    });

    rooms.forEach(room => {
        const node = document.getElementById(`node-${room.id}`);
        if (!node) return;
        node.style.left = `${room.x}px`;
        node.style.top = `${room.y}px`;
    });
}

// CSP Solver Logic
const solveBtn = document.getElementById('solve-btn');
const resetBtn = document.getElementById('reset-btn');
const algoStatus = document.getElementById('algo-status');
const historyLog = document.getElementById('history-log');

let isSolving = false;
let solveTimeouts = [];

solveBtn.addEventListener('click', () => {
    if (isSolving) return;
    if (colors.length === 0) {
        alert("Please add some colors to the domain first.");
        return;
    }
    if (rooms.length === 0) {
        alert("Please add some rooms to color.");
        return;
    }

    resetColors();
    isSolving = true;
    solveBtn.disabled = true;
    algoStatus.innerText = "Starting solving process...";
    if (historyLog) historyLog.innerHTML = '';
    logStep("Initialization", "Built constraint graph and started standard chronological backtracking.", "#60a5fa");

    const adj = {};
    rooms.forEach(r => adj[r.id] = []);
    edges.forEach(e => {
        adj[e.room1Id].push(e.room2Id);
        adj[e.room2Id].push(e.room1Id);
    });

    const steps = [];

    function backtrack(roomIndex, currentAssignment) {
        if (roomIndex === rooms.length) {
            steps.push({ type: 'success', assignment: { ...currentAssignment } });
            return true;
        }

        const room = rooms[roomIndex];

        for (let c of colors) {
            steps.push({ type: 'try', roomId: room.id, color: c, roomName: room.name });

            // 1. Check Custom Unary Constraints
            let unaryConflict = false;
            let unaryConflictMsg = "";
            for (let cc of customConstraints) {
                if (cc.roomId === room.id) {
                    if (cc.type === 'REQUIRE' && cc.colorHex !== c.hex) {
                        unaryConflict = true;
                        const reqColor = colors.find(col => col.hex === cc.colorHex) || { name: "required color" };
                        unaryConflictMsg = `Must be ${reqColor.name}`;
                        break;
                    }
                    if (cc.type === 'EXCLUDE' && cc.colorHex === c.hex) {
                        unaryConflict = true;
                        unaryConflictMsg = `Must NOT be ${c.name}`;
                        break;
                    }
                }
            }

            if (unaryConflict) {
                steps.push({ type: 'conflict_unary', roomId: room.id, color: c, roomName: room.name, msg: unaryConflictMsg });
                continue; // skip this color
            }

            // 2. Check Adjacency Constraints
            const conflicts = [];
            for (let neighborId of adj[room.id]) {
                if (currentAssignment[neighborId] === c.hex) {
                    conflicts.push(edges.find(e => (e.room1Id === room.id && e.room2Id === neighborId) || (e.room1Id === neighborId && e.room2Id === room.id)).id);
                }
            }

            if (conflicts.length > 0) {
                steps.push({ type: 'conflict', roomId: room.id, color: c, conflicts, roomName: room.name });
            } else {
                currentAssignment[room.id] = c.hex;
                steps.push({ type: 'assign', roomId: room.id, color: c, roomName: room.name });

                if (backtrack(roomIndex + 1, currentAssignment)) {
                    return true;
                }

                steps.push({ type: 'backtrack', roomId: room.id, roomName: room.name });
                delete currentAssignment[room.id];
            }
        }

        return false;
    }

    const assignment = {};
    const success = backtrack(0, assignment);

    if (!success) {
        steps.push({ type: 'fail' });
    }

    visualizeSteps(steps);
});

resetBtn.addEventListener('click', () => {
    solveTimeouts.forEach(t => clearTimeout(t));
    solveTimeouts = [];
    isSolving = false;
    solveBtn.disabled = false;
    resetColors();
    algoStatus.innerText = "Waiting to start...";
    if (historyLog) historyLog.innerHTML = '';

    // reset node glows and edge conflicts
    document.querySelectorAll('.edge.conflict').forEach(e => e.classList.remove('conflict'));
    document.querySelectorAll('.node').forEach(n => {
        n.style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
        n.style.borderColor = "#64748b";
    });
});

function resetColors() {
    rooms.forEach(r => r.color = null);
    updateUI();
}

function logStep(action, details, colorHex = "#cbd5e1") {
    if (!historyLog) return;
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span style="color: ${colorHex}; font-weight: bold;">[${action}]</span> ${details}`;
    historyLog.appendChild(entry);
    historyLog.scrollTop = historyLog.scrollHeight;
}

function visualizeSteps(steps) {
    let delay = 0;
    const stepDuration = 800; // ms per step

    steps.forEach((step, index) => {
        const t = setTimeout(() => {
            document.querySelectorAll('.edge.conflict').forEach(e => e.classList.remove('conflict'));

            if (step.type === 'try') {
                algoStatus.innerHTML = `Trying <span style="background-color:${step.color.hex}; color:#fff; padding:2px 6px; border-radius:4px; text-shadow:0 1px 2px rgba(0,0,0,0.5);">${step.color.name}</span> for <strong>${step.roomName}</strong>...`;
                const roomIndex = rooms.findIndex(r => r.id === step.roomId);
                rooms[roomIndex].color = step.color.hex;
                renderGraph();
                logStep("TRY", `Assigning <span style="color:${step.color.hex}">${step.color.name}</span> to ${step.roomName}.`, "#3b82f6");
            }
            else if (step.type === 'conflict_unary') {
                algoStatus.innerHTML = `<span style="color:var(--danger); font-weight:bold;">Rule Conflict!</span> <strong style="color:var(--danger)">${step.roomName}</strong> ${step.msg}.`;
                const nodeEl = document.getElementById(`node-${step.roomId}`);
                if (nodeEl) {
                    nodeEl.style.boxShadow = "0 0 15px var(--danger)";
                    nodeEl.style.borderColor = "var(--danger)";
                    setTimeout(() => {
                        nodeEl.style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
                        nodeEl.style.borderColor = "#64748b";
                    }, stepDuration * 1.5 - 100);
                }
                logStep("RULE CONFLICT", `${step.roomName} failed custom rule: ${step.msg}.`, "var(--danger)");
            }
            else if (step.type === 'conflict') {
                algoStatus.innerHTML = `<span style="color:var(--danger); font-weight:bold;">Adjacency Conflict!</span> Adjacent room already uses <span style="background-color:${step.color.hex}; color:#fff; padding:2px 6px; border-radius:4px; text-shadow:0 1px 2px rgba(0,0,0,0.5);">${step.color.name}</span>.`;
                step.conflicts.forEach(edgeId => {
                    const edgeEl = document.getElementById(`edge-${edgeId}`);
                    if (edgeEl) edgeEl.classList.add('conflict');
                });
                logStep("CONFLICT", `Constraint failed for ${step.roomName} with color <span style="color:${step.color.hex}">${step.color.name}</span>.`, "var(--danger)");
            }
            else if (step.type === 'assign') {
                algoStatus.innerHTML = `Assigned <span style="background-color:${step.color.hex}; color:#fff; padding:2px 6px; border-radius:4px; text-shadow:0 1px 2px rgba(0,0,0,0.5);">${step.color.name}</span> to <strong>${step.roomName}</strong> successfully.`;
                logStep("ASSIGN", `Successfully colored ${step.roomName} <span style="color:${step.color.hex}">${step.color.name}</span>.`, "var(--success)");
            }
            else if (step.type === 'backtrack') {
                algoStatus.innerHTML = `<span style="color:#fbbf24; font-weight:bold;">Backtracking</span> from <strong>${step.roomName}</strong>. Removing color.`;
                const roomIndex = rooms.findIndex(r => r.id === step.roomId);
                rooms[roomIndex].color = null;
                renderGraph();
                logStep("BACKTRACK", `Domain exhausted for ${step.roomName}. Reverting previous assignment.`, "#fbbf24");
            }
            else if (step.type === 'success') {
                algoStatus.innerHTML = `<span style="color:var(--success); font-weight:bold;">Solution Found!</span> All rooms colored successfully.`;
                isSolving = false;
                solveBtn.disabled = false;
                logStep("SUCCESS", "Graph coloring completed successfully.", "var(--success)");
            }
            else if (step.type === 'fail') {
                algoStatus.innerHTML = `<span style="color:var(--danger); font-weight:bold;">No Solution!</span> Need more colors or fewer constraints.`;
                isSolving = false;
                solveBtn.disabled = false;
                logStep("FAILURE", "No valid coloring is possible with the given constraints and domain.", "var(--danger)");
            }

        }, delay);
        solveTimeouts.push(t);

        if (step.type === 'conflict' || step.type === 'conflict_unary') delay += stepDuration * 1.5;
        else if (step.type === 'assign') delay += stepDuration * 0.5;
        else delay += stepDuration;
    });
}

// Initial default setup
window.onload = () => {
    // Add default domain
    addColor('#ef4444', 'Red');
    addColor('#3b82f6', 'Blue');
    addColor('#10b981', 'Green');
    // Add default variables
    addRoom('Bedroom');
    addRoom('Kitchen');
    addRoom('Bathroom');
    addRoom('Living Room');
    // Add default constraints
    addEdge(1, 2);
    addEdge(2, 3);
    addEdge(3, 4);
    addEdge(1, 4);
    addEdge(1, 3);
};

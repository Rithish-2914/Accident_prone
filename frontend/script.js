// Initialize Map (Centering on India default)
const map = L.map('map', {
    zoomControl: false // Custom placement manually over Tailwind UI
}).setView([20.5937, 78.9629], 5);

// Try to get user location
map.locate({ setView: true, maxZoom: 12 });

// Base map layer (OpenStreetMap) with attribution
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// Add zoom control manually to bottom left
L.control.zoom({
    position: 'bottomleft'
}).addTo(map);

// Heatmap Layer
let heatLayer = L.heatLayer([], {
    radius: 30,
    blur: 20,
    maxZoom: 15,
    gradient: {
        0.2: '#3b82f6', // blue-500
        0.4: '#06b6d4', // cyan-500
        0.6: '#eab308', // yellow-500
        0.8: '#f97316', // orange-500
        1.0: '#ef4444'  // red-500
    }
}).addTo(map);

// Marker Layer Group
let markerLayer = L.layerGroup().addTo(map);

// State
let allIncidents = [];
let activeFilters = new Set(['All']);

// DOM Elements
const reportModal = document.getElementById('reportModal');
const reportModalContent = document.getElementById('reportModalContent');
const reportForm = document.getElementById('reportForm');
const cancelBtn = document.getElementById('cancelBtn');
const latInput = document.getElementById('lat');
const lngInput = document.getElementById('lng');
const submitBtn = document.getElementById('submitBtn');

const filterPanel = document.getElementById('filterPanel');
const showFilterBtn = document.getElementById('showFilterBtn');
const closeFilterBtn = document.getElementById('closeFilterBtn');
const filterCheckboxes = document.querySelectorAll('.filter-cb');
const severityRadios = document.querySelectorAll('input[name="severity_radio"]');
const severityHidden = document.getElementById('severity');

// ----- Event Listeners -----

const locateMeBtn = document.getElementById('locateMeBtn');
if (locateMeBtn) {
    locateMeBtn.addEventListener('click', () => {
        map.locate({ setView: true, maxZoom: 15 });
    });
}

// Handle radio buttons for severity (Custom UI)
severityRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        severityHidden.value = e.target.value;
    });
});

// API Base URL - relative path allows FastAPI to serve it flawlessly
const API_BASE = window.location.origin === "file://"
    ? "http://127.0.0.1:8000" // Testing locally without server
    : ""; // When served by FastAPI, use relative path

// Map Click -> Open Report Modal
map.on('click', function (e) {
    const { lat, lng } = e.latlng;
    latInput.value = lat;
    lngInput.value = lng;

    // Add temporary visual marker
    const tempMarkerHtml = `
        <div style="background-color: #ef4444; width: 1.5rem; height: 1.5rem; display: block; position: relative; border-radius: 50%; border: 3px solid #1e293b; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); left: -0.75rem; top: -0.75rem; animation: pulse 2s infinite;"></div>
    `;

    const tempIcon = L.divIcon({
        className: "custom-temp-pin",
        html: tempMarkerHtml
    });

    const tempMarker = L.marker([lat, lng], { icon: tempIcon }).addTo(map);

    // Show modal with animation
    reportModal.classList.remove('hidden');
    // slight delay for transition
    setTimeout(() => {
        reportModal.classList.remove('opacity-0');
        reportModalContent.classList.remove('scale-95');
        reportModalContent.classList.add('scale-100');
    }, 10);

    // Cleanup temp marker if cancelled
    const cleanup = () => { map.removeLayer(tempMarker); };

    const closeModal = () => {
        reportModal.classList.add('opacity-0');
        reportModalContent.classList.remove('scale-100');
        reportModalContent.classList.add('scale-95');
        setTimeout(() => {
            reportModal.classList.add('hidden');
            cleanup();
        }, 300); // match transition duration
    };

    cancelBtn.onclick = closeModal;
    window.tempCleanup = cleanup; // store globally for form submit
    window.closeModal = closeModal;
});

// Submit Report
reportForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!severityHidden.value) {
        alert("Please select a severity level.");
        return;
    }

    const payload = {
        latitude: parseFloat(latInput.value),
        longitude: parseFloat(lngInput.value),
        type: document.getElementById('type').value,
        severity: severityHidden.value,
        description: document.getElementById('description').value,
        notify_police: document.getElementById('notifyPoliceCb').checked
    };

    try {
        const originalText = submitBtn.innerText;
        submitBtn.innerText = 'Reporting...';
        submitBtn.disabled = true;

        const response = await fetch(`${API_BASE}/report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            const notifiedPolice = document.getElementById('notifyPoliceCb').checked;
            reportForm.reset();
            // Reset radio UI
            severityRadios.forEach(r => r.checked = false);
            severityHidden.value = "";

            if (window.closeModal) window.closeModal();

            if (notifiedPolice) {
                alert("🚨 POLICE NOTIFIED! Authorities have been dispatched to the location.");
            }

            // Reload data
            loadIncidents();
        } else {
            console.error("Failed to submit:", await response.text());
            alert('Failed to submit report. Ensure the backend is running.');
        }

        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
    } catch (error) {
        console.error('Error reporting:', error);
        alert('API error: Is the backend server running?');
        submitBtn.innerText = 'Submit Report';
        submitBtn.disabled = false;
    }
});

// UI Logic
showFilterBtn.addEventListener('click', () => {
    filterPanel.classList.remove('hidden');
    setTimeout(() => {
        filterPanel.classList.remove('opacity-0', 'translate-y-4');
    }, 10);
});

closeFilterBtn.addEventListener('click', () => {
    filterPanel.classList.add('opacity-0', 'translate-y-4');
    setTimeout(() => {
        filterPanel.classList.add('hidden');
    }, 300);
});

filterCheckboxes.forEach(cb => {
    cb.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'All') {
            if (e.target.checked) {
                activeFilters.clear();
                activeFilters.add('All');
                // Uncheck others
                filterCheckboxes.forEach(c => { if (c.value !== 'All') c.checked = false; });
            } else {
                activeFilters.delete('All');
            }
        } else {
            if (e.target.checked) {
                activeFilters.add(val);
                // Uncheck 'All' if checking specific
                const allCb = document.querySelector('.filter-cb[value="All"]');
                allCb.checked = false;
                activeFilters.delete('All');
            } else {
                activeFilters.delete(val);
            }
        }

        // If nothing checked, check 'All'
        if (activeFilters.size === 0) {
            const allCb = document.querySelector('.filter-cb[value="All"]');
            allCb.checked = true;
            activeFilters.add('All');
        }

        renderMapData();
    });
});

// ----- Data Functions -----

async function loadIncidents() {
    try {
        const response = await fetch(`${API_BASE}/incidents`);
        if (response.ok) {
            allIncidents = await response.json();
            renderMapData();
        } else {
            console.log("No data returned from API");
        }
    } catch (error) {
        console.error("Failed to fetch incidents (Is the backend running?):", error);
    }
}

function renderMapData() {
    // Clear existing
    heatLayer.setLatLngs([]);
    markerLayer.clearLayers();

    const heatData = [];

    // Define weights
    const severityWeights = {
        'High': 1.0,
        'Medium': 0.6,
        'Low': 0.3
    };

    // Define colors for markers mapped to Tailwind equivalent colors
    const typeColors = {
        'Accident': '#ef4444', // red-500
        'Near Miss': '#f97316', // orange-500
        'Pothole': '#eab308', // yellow-500
        'Poor Lighting': '#94a3b8' // slate-400
    };

    allIncidents.forEach(inc => {
        // Filter logic
        if (!activeFilters.has('All') && !activeFilters.has(inc.type)) {
            return; // Skip if not matching filters
        }

        // Add to heatmap
        const weight = severityWeights[inc.severity] || 0.5;
        heatData.push([inc.latitude, inc.longitude, weight]);

        // Add Marker with Popup
        const color = typeColors[inc.type] || '#3b82f6'; // fallback blue

        // Custom marker style mimicking Tailwind colors and premium UI
        const markerHtmlStyles = `
            background-color: ${color};
            width: 1.25rem;
            height: 1.25rem;
            display: block;
            left: -0.625rem;
            top: -0.625rem;
            position: relative;
            border-radius: 50%;
            border: 2px solid #1e293b;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.15);
        `;

        const icon = L.divIcon({
            className: "custom-pin",
            html: `<span style="${markerHtmlStyles}"></span>`
        });

        // Elegant dark popup
        const getSeverityBadge = (severity) => {
            if (severity === 'High') return `<span class="px-2.5 py-1 box-border rounded font-semibold text-xs bg-red-500/20 text-red-400 border border-red-500/30">High Severity</span>`;
            if (severity === 'Medium') return `<span class="px-2.5 py-1 rounded font-semibold text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30">Medium Severity</span>`;
            return `<span class="px-2.5 py-1 rounded font-semibold text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30">Low Severity</span>`;
        };

        const popupContent = `
            <div class="text-slate-200 font-sans p-2 min-w-[220px]">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="font-bold text-lg text-white m-0 flex items-center gap-2">
                        <span style="width:10px;height:10px;border-radius:50%;background-color:${color};display:inline-block;"></span>
                        ${inc.type}
                    </h4>
                </div>
                <div class="mb-3">
                    ${getSeverityBadge(inc.severity)}
                </div>
                ${inc.description ? `<p class="text-sm mt-3 text-slate-300 italic border-l-2 border-slate-600 pl-3 py-1 bg-slate-800/50 rounded-r">"${inc.description}"</p>` : ''}
                <div class="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-700 flex justify-between items-center">
                    <span>${new Date(inc.created_at).toLocaleDateString()}</span>
                    <span>${new Date(inc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            </div>
        `;

        L.marker([inc.latitude, inc.longitude], { icon: icon })
            .bindPopup(popupContent, { maxWidth: 320, minWidth: 220 })
            .addTo(markerLayer);
    });

    // Update heatmap
    heatLayer.setLatLngs(heatData);
}

// Initial load
loadIncidents();

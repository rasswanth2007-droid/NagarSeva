const { app, analytics, db, auth, storage } = require('./firebase-config.js');
const { collection, addDoc, getDocs, query, orderBy, limit, deleteDoc, doc, serverTimestamp } = require('firebase/firestore');
require('./styles.css');
const L = require('leaflet');
require('leaflet/dist/leaflet.css');

// Make L globally available for map functions
window.L = L;

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('NagarSeva - Firebase initialized successfully');
    console.log('Firebase App:', app);
    console.log('Analytics:', analytics);
    console.log('Firestore:', db);
    console.log('Auth:', auth);
    console.log('Storage:', storage);
    
    // Initialize the existing application logic FIRST
    // (this registers all onclick handlers on window)
    initializeApp();
    
    // Then test Firebase connectivity (non-blocking)
    try {
        testFirebaseConnectivity();
    } catch(e) {
        console.error('Firebase connectivity test error:', e);
    }
    
    // Load problems from Firebase (non-blocking)
    try {
        if (window.loadProblemsFromFirebase) {
            window.loadProblemsFromFirebase();
        }
    } catch(e) {
        console.error('Error loading problems:', e);
    }
});

function testFirebaseConnectivity() {
    // Test basic Firestore connectivity using v9 modular API
    const testCol = collection(db, 'connectivity-test');
    addDoc(testCol, {
        test: true,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    })
    .then(() => {
        console.log('✅ Firebase connectivity test passed');
        // Clean up test document
        return getDocs(query(testCol, limit(1)));
    })
    .then((snapshot) => {
        snapshot.forEach((d) => {
            deleteDoc(doc(db, 'connectivity-test', d.id));
        });
    })
    .catch((error) => {
        console.error('❌ Firebase connectivity test failed:', error);
        // Show user-friendly error message
        showConnectionError(error);
    });
}

function showConnectionError(error) {
    const errorMessage = document.createElement('div');
    errorMessage.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff6b6b;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        max-width: 300px;
        font-size: 14px;
    `;
    errorMessage.innerHTML = `
        <strong>Connection Issue</strong><br>
        Unable to connect to Firebase. Some features may not work.
        <br><small>Error: ${error.message}</small>
    `;
    document.body.appendChild(errorMessage);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (errorMessage.parentNode) {
            errorMessage.parentNode.removeChild(errorMessage);
        }
    }, 10000);
}

function initializeApp() {
    // Global variables
    const NGOS = [
        {id:1,name:"GreenEarth Foundation",zone:"Zone A & C",reg:"NGO/TN/2018/001234",lat:11.0168,lng:76.9558,staff:8,budget:12,problems:3,completion:65,color:"#1D9E75"},
        {id:2,name:"RuralAid Society",zone:"Zone A & B",reg:"NGO/TN/2019/005678",lat:11.0200,lng:76.9400,staff:5,budget:8,problems:2,completion:40,color:"#534AB7"},
        {id:3,name:"UrbanCare Trust",zone:"Zone B & D",reg:"NGO/TN/2017/002345",lat:11.0050,lng:76.9620,staff:12,budget:15,problems:2,completion:20,color:"#D85A30"},
        {id:4,name:"EcoMission India",zone:"Zone C",reg:"NGO/TN/2020/009012",lat:11.0280,lng:76.9500,staff:4,budget:6,problems:1,completion:80,color:"#BA7517"},
        {id:5,name:"CivicHope Org",zone:"Zone C & D",reg:"NGO/TN/2021/003456",lat:11.0120,lng:76.9700,staff:3,budget:5,problems:2,completion:30,color:"#185FA5"}
    ];
    
    const PROBLEMS = [
        {id:1,title:"Contaminated Water Supply",zone:"Zone A - Gandhipuram",sev:"Critical",sevRank:1,status:"Active",cost:4.5,dueDate:"2025-06-15",ngos:["GreenEarth Foundation","RuralAid Society"],merged:true,progress:65,lat:11.0180,lng:76.9580,lat2:11.019,lng2:76.96,remarks:["Water is still brownish near 4th street.","Supply disrupted for 3 days now!"]},
        {id:2,title:"Broken Road Infrastructure",zone:"Zone B - RS Puram",sev:"High",sevRank:2,status:"Planning",cost:3.2,dueDate:"2025-07-10",ngos:["UrbanCare Trust"],merged:false,progress:10,lat:11.0060,lng:76.9640,lat2:null,lng2:null,remarks:["Potholes causing accidents near school."]},
        {id:3,title:"Illegal Waste Dumping",zone:"Zone C - Saibaba Colony",sev:"High",sevRank:3,status:"Merged",cost:2.1,dueDate:"2025-07-01",ngos:["GreenEarth Foundation","EcoMission India","CivicHope Org"],merged:true,progress:30,lat:11.0290,lng:76.9510,lat2:11.03,lng2:76.952,remarks:["Garbage pile near bus stand growing daily.","Children playing near the dump — very dangerous!"]},
        {id:4,title:"Open Sewage Lines",zone:"Zone A - Singanallur",sev:"Medium",sevRank:4,status:"Planning",cost:5.0,dueDate:"2025-08-01",ngos:["RuralAid Society"],merged:false,progress:5,lat:11.0130,lng:76.9560,lat2:null,lng2:null,remarks:[]},
        {id:5,title:"No Street Lighting",zone:"Zone D - Peelamedu",sev:"Medium",sevRank:5,status:"Active",cost:1.8,dueDate:"2025-06-30",ngos:["UrbanCare Trust","CivicHope Org"],merged:true,progress:45,lat:11.0110,lng:76.9720,lat2:11.012,lng2:76.973,remarks:["Women feel unsafe walking at night."]}
    ];

    let currentLogin = '';
    let mapsInit = {};

    // Make functions globally available
    window.goHome = goHome;
    window.showLogin = showLogin;
    window.doLogin = doLogin;
    window.switchTab = switchTab;
    window.adminPage = adminPage;
    window.ngoPage = ngoPage;
    window.pubPage = pubPage;
    window.toggleMapLayer = toggleMapLayer;
    window.logProblem = logProblem;
    window.submitRemark = submitRemark;
    window.loadProblemsFromFirebase = loadProblemsFromFirebase;
    window.renderNgoDashboard = renderNgoDashboard;
    window.goPublicDirectly = goPublicDirectly;

    function goHome(){
        document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
        document.getElementById('landing').style.display='flex';
    }

    function goPublicDirectly(){
        document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
        document.getElementById('landing').style.display='none';
        document.getElementById('public-screen').classList.add('active');
        pubPage('pubtrack');
        setTimeout(()=>{initMap('pub-map',false);mapsInit['pub-map']=true;},300);
    }

    function showLogin(type){
        currentLogin = type;
        document.getElementById('landing').style.display='none';
        document.getElementById('auth-screen').classList.add('active');
        renderAuth(type);
    }

    function renderAuth(type){
        const box = document.getElementById('auth-box');
        if(type === 'admin'){
            box.innerHTML = `
                <h2>Admin Access</h2>
                <p>Enter your credentials to continue</p>
                <div class="form-group"><label>Username</label><input type="text" value="admin" id="a-user"/></div>
                <div class="form-group"><label>Password</label><input type="password" value="admin123" id="a-pass"/></div>
                <button class="btn btn-primary" style="width:100%;margin-top:0.5rem" onclick="doLogin('admin')">Login as Admin</button>
            `;
        } else if(type === 'ngo'){
            box.innerHTML = `
                <h2>NGO Portal</h2>
                <p>Sign in or register your NGO</p>
                <div class="auth-tabs">
                    <div class="auth-tab active" id="tab-signin" onclick="switchTab('signin')">Sign In</div>
                    <div class="auth-tab" id="tab-signup" onclick="switchTab('signup')">Sign Up</div>
                </div>
                <div id="ngo-signin">
                    <div class="form-group"><label>Registered Email</label><input type="email" placeholder="ngo@example.org"/></div>
                    <div class="form-group"><label>Password</label><input type="password" placeholder="••••••••"/></div>
                    <button class="btn btn-primary" style="width:100%" onclick="doLogin('ngo')">Sign In</button>
                </div>
                <div id="ngo-signup" style="display:none">
                    <div class="form-group"><label>Select Govt. Authorized NGO</label>
                        <select>
                            <option>-- Select NGO --</option>
                            <option>GreenEarth Foundation (NGO/TN/2018/001234)</option>
                            <option>RuralAid Society (NGO/TN/2019/005678)</option>
                            <option>UrbanCare Trust (NGO/TN/2017/002345)</option>
                            <option>EcoMission India (NGO/TN/2020/009012)</option>
                            <option>CivicHope Org (NGO/TN/2021/003456)</option>
                            <option>Helping Hands NGO (NGO/TN/2022/007890)</option>
                            <option>Jan Seva Trust (NGO/TN/2016/004321)</option>
                        </select>
                    </div>
                    <div class="upload-area" onclick="alert('Photo upload simulation — in production this opens file picker')">
                        📷 Upload Office Photos<br><span style="font-size:0.78rem;color:#aaa">Click to upload (JPG, PNG, max 5MB each)</span>
                    </div>
                    <div style="margin-top:1rem">
                        <div style="font-size:0.88rem;font-weight:600;color:#444;margin-bottom:0.5rem">Staff / Manpower Details</div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">
                            <div class="form-group" style="margin-bottom:0"><label>Name</label><input placeholder="Full name"/></div>
                            <div class="form-group" style="margin-bottom:0"><label>Mobile</label><input placeholder="10-digit"/></div>
                            <div class="form-group" style="margin-bottom:0"><label>Email</label><input placeholder="email@ngo.org"/></div>
                            <div class="form-group" style="margin-bottom:0"><label>Role</label><input placeholder="e.g. Field Worker"/></div>
                        </div>
                        <button class="btn btn-secondary btn-sm" style="margin-top:0.5rem">+ Add Another Staff</button>
                    </div>
                    <button class="btn btn-primary" style="width:100%;margin-top:1rem" onclick="doLogin('ngo')">Register NGO</button>
                </div>
            `;
        } else {
            box.innerHTML = `
                <h2>Public Login</h2>
                <p>Track welfare work in your area</p>
                <div class="form-group"><label>Email ID</label><input type="email" placeholder="you@email.com"/></div>
                <div class="form-group"><label>Mobile Number</label><input type="tel" placeholder="10-digit mobile"/></div>
                <button class="btn btn-primary" style="width:100%;margin-top:0.5rem" onclick="doLogin('public')">Continue</button>
                <p style="text-align:center;font-size:0.8rem;color:var(--gray);margin-top:1rem">No password needed — simple & secure access</p>
            `;
        }
    }

    function switchTab(t){
        document.getElementById('tab-signin').classList.toggle('active',t==='signin');
        document.getElementById('tab-signup').classList.toggle('active',t==='signup');
        document.getElementById('ngo-signin').style.display=t==='signin'?'block':'none';
        document.getElementById('ngo-signup').style.display=t==='signup'?'block':'none';
    }

    function doLogin(type){
        document.getElementById('auth-screen').classList.remove('active');
        if(type === 'admin'){
            document.getElementById('admin-screen').classList.add('active');
            setTimeout(()=>initMap('map',true),300);
        } else if(type === 'ngo'){
            document.getElementById('ngo-screen').classList.add('active');
            renderZoneProbs();
        } else {
            document.getElementById('public-screen').classList.add('active');
            renderPubProbs();
            renderRemarks();
        }
    }

    function adminPage(p){
        document.querySelectorAll('#admin-sidebar .nav-item').forEach(n=>n.classList.remove('active'));
        document.querySelector(`#admin-sidebar [data-p="${p}"]`).classList.add('active');
        document.querySelectorAll('#admin-screen .page').forEach(pg=>pg.classList.remove('active'));
        document.getElementById('admin-'+p).classList.add('active');
        if(p === 'map' && !mapsInit['admin-map']){
            setTimeout(()=>{initMap('map',true);mapsInit['admin-map']=true;},200);
        }
        if(p === 'ngos'){renderAdminNgos();}
        if(p === 'problems'){renderAdminProbs();}
    }

    function ngoPage(p){
        document.querySelectorAll('#ngo-sidebar .nav-item').forEach(n=>n.classList.remove('active'));
        document.querySelector(`#ngo-sidebar [data-p="${p}"]`).classList.add('active');
        document.querySelectorAll('#ngo-screen .page').forEach(pg=>pg.classList.remove('active'));
        document.getElementById('ngo-'+p).classList.add('active');
        
        // Load Firebase data when dashboard is accessed
        if(p === 'ngodash'){
            renderNgoDashboard();
        }
        
        if(p === 'ngomap' && !mapsInit['ngo-map']){
            setTimeout(()=>{initMap('ngo-map',true);mapsInit['ngo-map']=true;},200);
        }
    }

    function pubPage(p){
        document.querySelectorAll('#public-screen .nav-item').forEach(n=>n.classList.remove('active'));
        const el = document.querySelector(`#public-screen [data-p="${p}"]`);
        if(el) el.classList.add('active');
        document.querySelectorAll('#public-screen .page').forEach(pg=>pg.classList.remove('active'));
        document.getElementById('public-'+p).classList.add('active');
        if(p === 'pubmap' && !mapsInit['pub-map']){
            setTimeout(()=>{initMap('pub-map',false);mapsInit['pub-map']=true;},200);
        }
    }

    // Map instances and layer groups storage
    let mapInstances = {};
    let mapLayers = {};

    function createNgoIcon(ngo) {
        return L.divIcon({
            html: `<div style="position:relative;display:flex;align-items:center;justify-content:center">
                <div style="background:${ngo.color};width:18px;height:18px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center">
                    <span style="color:white;font-size:8px;font-weight:800;line-height:1">${ngo.name.substring(0,1)}</span>
                </div>
            </div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
            popupAnchor: [0, -12],
            className: ''
        });
    }

    function createProblemIcon(problem) {
        const c = problem.sev === 'Critical' ? '#A32D2D' : problem.sev === 'High' ? '#BA7517' : '#185FA5';
        const size = problem.sev === 'Critical' ? 16 : 13;
        const pulseHtml = problem.sev === 'Critical' 
            ? `<div style="position:absolute;inset:-6px;border-radius:50%;background:${c};animation:pulse-ring 2s ease-out infinite;opacity:0.4"></div>` 
            : '';
        return L.divIcon({
            html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size+12}px;height:${size+12}px">
                ${pulseHtml}
                <div style="background:${c};width:${size}px;height:${size}px;border-radius:3px;border:2.5px solid white;transform:rotate(45deg);box-shadow:0 2px 8px rgba(0,0,0,0.35);position:relative;z-index:2"></div>
            </div>`,
            iconSize: [size + 12, size + 12],
            iconAnchor: [(size + 12) / 2, (size + 12) / 2],
            popupAnchor: [0, -(size / 2 + 4)],
            className: ''
        });
    }

    function createNgoPopup(ngo) {
        return `<div class="popup-card">
            <div class="popup-header" style="background:${ngo.color}">
                🌿 ${ngo.name}
            </div>
            <div class="popup-body">
                <div class="popup-row"><span class="popup-label">Zone</span><span class="popup-value">${ngo.zone}</span></div>
                <div class="popup-row"><span class="popup-label">Registration</span><span class="popup-value" style="font-size:0.76rem">${ngo.reg}</span></div>
                <div class="popup-row"><span class="popup-label">Staff</span><span class="popup-value">${ngo.staff} members</span></div>
                <div class="popup-row"><span class="popup-label">Budget</span><span class="popup-value">₹${ngo.budget}L</span></div>
                <div class="popup-row"><span class="popup-label">Problems</span><span class="popup-value">${ngo.problems} assigned</span></div>
                <div class="popup-progress">
                    <div class="popup-row"><span class="popup-label">Completion</span><span class="popup-value" style="color:${ngo.completion >= 60 ? 'var(--green)' : 'var(--amber)'}">${ngo.completion}%</span></div>
                    <div class="progress-wrap"><div class="progress-bar ${ngo.completion >= 60 ? 'progress-green' : 'progress-amber'}" style="width:${ngo.completion}%"></div></div>
                </div>
            </div>
        </div>`;
    }

    function createProblemPopup(prob) {
        const c = prob.sev === 'Critical' ? '#A32D2D' : prob.sev === 'High' ? '#BA7517' : '#185FA5';
        const bgLight = prob.sev === 'Critical' ? '#FCEBEB' : prob.sev === 'High' ? '#FAEEDA' : '#E6F1FB';
        return `<div class="popup-card">
            <div class="popup-header" style="background:${c}">
                ⚠️ ${prob.title}
            </div>
            <div class="popup-body">
                <div style="display:inline-block;padding:2px 8px;border-radius:12px;background:${bgLight};color:${c};font-size:0.75rem;font-weight:600;margin-bottom:8px">${prob.sev} Severity</div>
                <div class="popup-row"><span class="popup-label">Zone</span><span class="popup-value">${prob.zone}</span></div>
                <div class="popup-row"><span class="popup-label">Status</span><span class="popup-value">${prob.status}${prob.merged ? ' (Merged)' : ''}</span></div>
                <div class="popup-row"><span class="popup-label">Est. Cost</span><span class="popup-value">₹${prob.cost}L</span></div>
                <div class="popup-row"><span class="popup-label">Due Date</span><span class="popup-value">${prob.dueDate}</span></div>
                <div class="popup-row"><span class="popup-label">NGOs</span><span class="popup-value">${prob.ngos.length}</span></div>
                <div style="margin-top:6px">${prob.ngos.map(n => `<span style="display:inline-block;background:var(--green-light);color:var(--green-dark);padding:1px 7px;border-radius:10px;font-size:0.72rem;margin:2px;font-weight:500">🌿 ${n}</span>`).join('')}</div>
                <div class="popup-progress">
                    <div class="popup-row"><span class="popup-label">Progress</span><span class="popup-value" style="color:${prob.progress >= 50 ? 'var(--green)' : 'var(--amber)'}">${prob.progress}%</span></div>
                    <div class="progress-wrap"><div class="progress-bar ${prob.progress >= 50 ? 'progress-green' : 'progress-amber'}" style="width:${prob.progress}%"></div></div>
                </div>
                ${prob.remarks.length > 0 ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid #eee"><div style="font-size:0.75rem;color:var(--gray);margin-bottom:4px">💬 Latest Remark:</div><div style="font-size:0.82rem;color:#333;font-style:italic">"${prob.remarks[0]}"</div></div>` : ''}
            </div>
        </div>`;
    }

    function initMap(divId, showProbs) {
        // If map already exists, just invalidate size
        if (mapInstances[divId]) {
            mapInstances[divId].invalidateSize();
            return;
        }

        const m = L.map(divId, {
            zoomControl: false,
            scrollWheelZoom: true
        }).setView([11.0168, 76.9558], 13);

        // Add zoom control to top-right
        L.control.zoom({ position: 'topright' }).addTo(m);

        // CartoDB Positron tile layer for a cleaner look
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(m);

        // Create layer groups
        const ngoLayer = L.layerGroup();
        const problemLayer = L.layerGroup();
        const criticalLayer = L.layerGroup();
        const zoneLayer = L.layerGroup();

        // Add NGO markers
        NGOS.forEach(n => {
            const marker = L.marker([n.lat, n.lng], { icon: createNgoIcon(n) })
                .bindPopup(createNgoPopup(n), { maxWidth: 280, closeButton: true });
            ngoLayer.addLayer(marker);
        });

        // Add Problem markers and zones
        if (showProbs) {
            PROBLEMS.forEach(p => {
                const c = p.sev === 'Critical' ? '#A32D2D' : p.sev === 'High' ? '#BA7517' : '#185FA5';
                const marker = L.marker([p.lat, p.lng], { icon: createProblemIcon(p) })
                    .bindPopup(createProblemPopup(p), { maxWidth: 300, closeButton: true });
                problemLayer.addLayer(marker);
                if (p.sev === 'Critical') criticalLayer.addLayer(marker);

                // Impact zone circles
                const radius = p.sev === 'Critical' ? 600 : p.sev === 'High' ? 400 : 250;
                const circle = L.circle([p.lat, p.lng], {
                    radius: radius,
                    color: c,
                    weight: 1.5,
                    opacity: 0.4,
                    fillColor: c,
                    fillOpacity: 0.08,
                    dashArray: '6,4'
                });
                zoneLayer.addLayer(circle);
            });
        }

        // Add all layers by default
        ngoLayer.addTo(m);
        problemLayer.addTo(m);

        // Store references
        mapInstances[divId] = m;
        mapLayers[divId] = { ngos: ngoLayer, problems: problemLayer, critical: criticalLayer, zones: zoneLayer };

        // Fix rendering after container becomes visible
        setTimeout(() => m.invalidateSize(), 100);
        setTimeout(() => m.invalidateSize(), 400);
    }

    // Layer toggle for admin map toolbar
    function toggleMapLayer(filter, btn) {
        const m = mapInstances['map'];
        const layers = mapLayers['map'];
        if (!m || !layers) return;

        // Update active button
        document.querySelectorAll('.map-toolbar .map-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Remove all layers first
        m.removeLayer(layers.ngos);
        m.removeLayer(layers.problems);
        m.removeLayer(layers.critical);
        m.removeLayer(layers.zones);

        switch(filter) {
            case 'all':
                layers.ngos.addTo(m);
                layers.problems.addTo(m);
                break;
            case 'ngos':
                layers.ngos.addTo(m);
                break;
            case 'problems':
                layers.problems.addTo(m);
                break;
            case 'critical':
                layers.critical.addTo(m);
                break;
            case 'zones':
                layers.ngos.addTo(m);
                layers.problems.addTo(m);
                layers.zones.addTo(m);
                break;
        }
    }

    function renderAdminNgos(){
        const el = document.getElementById('admin-ngo-list');
        el.innerHTML = NGOS.map(n=>`
            <div class="card" style="display:flex;gap:1rem;align-items:center">
                <div style="width:48px;height:48px;border-radius:50%;background:${n.color}22;color:${n.color};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1rem;flex-shrink:0">${n.name.substring(0,2).toUpperCase()}</div>
                <div style="flex:1">
                    <div style="font-weight:600">${n.name}</div>
                    <div style="font-size:0.82rem;color:var(--gray)">${n.zone} &nbsp;|&nbsp; Reg: ${n.reg}</div>
                    <div style="margin-top:6px"><span class="tag">👥 ${n.staff} staff</span><span class="tag">₹${n.budget}L budget</span><span class="tag">📋 ${n.problems} problems</span></div>
                </div>
                <div>
                    <div class="progress-wrap" style="width:100px"><div class="progress-bar progress-green" style="width:${n.completion}%"></div></div>
                    <div style="font-size:0.75rem;color:var(--gray);margin-top:3px">${n.completion}% done</div>
                </div>
            </div>
        `).join('');
    }

    function renderAdminProbs(){
        const el = document.getElementById('admin-problem-list');
        el.innerHTML = PROBLEMS.map(p=>{
            const sclass = p.sev === 'Critical'?'sev-critical':p.sev === 'High'?'sev-high':p.sev === 'Medium'?'sev-medium':'sev-low';
            const stclass = p.status === 'Active'?'status-active':p.status === 'Planning'?'status-planning':p.status === 'Completed'?'status-completed':'status-merged';
            const rankClass = ['','rank-1','rank-2','rank-3','rank-n','rank-n'][p.sevRank]||'rank-n';
            return `<div class="problem-card">
                <div><span class="rank ${rankClass}">${p.sevRank}</span></div>
                <div class="meta">
                    <div class="title">${p.title} <span class="badge-sev ${sclass}">${p.sev}</span>${p.merged?'<span class="tag" style="margin-left:6px;background:#FAEEDA;color:#BA7517">Merged</span>':''}</div>
                    <div class="sub">${p.zone} &nbsp;|&nbsp; Est. ₹${p.cost}L &nbsp;|&nbsp; Due: ${p.dueDate}</div>
                    <div style="margin-top:6px">${p.ngos.map(n=>`<span class="ngo-chip">🌿 ${n}</span>`).join('')}</div>
                    <div class="progress-wrap" style="margin-top:8px"><div class="progress-bar progress-green" style="width:${p.progress}%"></div></div>
                    <div style="font-size:0.78rem;color:var(--gray);margin-top:3px">${p.progress}% complete</div>
                </div>
                <div class="actions"><span class="badge-status ${stclass}">${p.status}</span></div>
            </div>`;
        }).join('');
    }

    function renderZoneProbs(){
        const el = document.getElementById('zone-prob-list');
        if(!el) return;
        el.innerHTML = PROBLEMS.map(p=>{
            const sclass = p.sev === 'Critical'?'sev-critical':p.sev === 'High'?'sev-high':p.sev === 'Medium'?'sev-medium':'sev-low';
            return `<div class="problem-card">
                <div><span class="rank ${['','rank-1','rank-2','rank-3','rank-n','rank-n'][p.sevRank]||'rank-n'}">${p.sevRank}</span></div>
                <div class="meta">
                    <div class="title">${p.title} <span class="badge-sev ${sclass}">${p.sev}</span>${p.merged?'<span class="tag" style="background:#FAEEDA;color:#BA7517;margin-left:4px">Auto-Merged</span>':''}</div>
                    <div class="sub">${p.zone} &nbsp;|&nbsp; Est. ₹${p.cost}L &nbsp;|&nbsp; Reported by ${p.ngos.length} NGO${p.ngos.length>1?'s':''}</div>
                    <div style="margin-top:4px">${p.ngos.map(n=>`<span class="tag">🌿 ${n}</span>`).join('')}</div>
                </div>
                <div class="actions"><button class="btn btn-primary btn-sm">Take Up</button></div>
            </div>`;
        }).join('');
    }

    function renderPubProbs(){
        const el = document.getElementById('pub-prob-list');
        if(!el) return;
        el.innerHTML = PROBLEMS.map(p=>{
            const sclass = p.sev === 'Critical'?'sev-critical':p.sev === 'High'?'sev-high':p.sev === 'Medium'?'sev-medium':'sev-low';
            const stclass = p.status === 'Active'?'status-active':p.status === 'Planning'?'status-planning':'status-merged';
            return `<div class="card">
                <div style="display:flex;gap:0.75rem;align-items:flex-start">
                    <span class="rank ${['','rank-1','rank-2','rank-3','rank-n','rank-n'][p.sevRank]||'rank-n'}">${p.sevRank}</span>
                    <div style="flex:1">
                        <div style="font-weight:600;margin-bottom:4px">${p.title} <span class="badge-sev ${sclass}">${p.sev}</span></div>
                        <div style="font-size:0.82rem;color:var(--gray);margin-bottom:8px">${p.zone} &nbsp;|&nbsp; Due: ${p.dueDate} &nbsp;|&nbsp; NGO: ${p.ngos[0]}</div>
                        <div style="font-size:0.82rem;margin-bottom:6px">Progress</div>
                        <div class="progress-wrap"><div class="progress-bar progress-green" style="width:${p.progress}%"></div></div>
                        <div style="font-size:0.75rem;color:var(--gray);margin-top:3px">${p.progress}% complete</div>
                        <div class="timeline" style="margin-top:12px">
                            <div class="tl-item done"><div class="tl-date">Survey Completed</div><div class="tl-text">Problem documented & verified</div></div>
                            <div class="tl-item ${p.progress>15?'done':''}"><div class="tl-date">NGO Assigned</div><div class="tl-text">${p.ngos.join(', ')}</div></div>
                            <div class="tl-item ${p.progress>50?'done':''}"><div class="tl-date">Work In Progress</div><div class="tl-text">Est. cost: ₹${p.cost}L</div></div>
                            <div class="tl-item ${p.progress===100?'done':''}"><div class="tl-date">Expected Completion: ${p.dueDate}</div><div class="tl-text">Closure & verification</div></div>
                        </div>
                    </div>
                    <span class="badge-status ${stclass}">${p.status}</span>
                </div>
            </div>`;
        }).join('');
    }

    function renderRemarks(){
        const el = document.getElementById('remark-list');
        if(!el) return;
        el.innerHTML = `
            <div class="card"><h3>Existing Public Remarks</h3>
                <div class="remark"><div class="author">Karthik Rajan — Contaminated Water Supply</div><div class="text">Water is still brownish near Gandhipuram 4th street. Please expedite!</div></div>
                <div class="remark"><div class="author">Mohammed Irfan — Illegal Waste Dumping</div><div class="text">The waste pile near the school has been reduced, good progress by GreenEarth team.</div></div>
                <div class="remark"><div class="author">Priya Suresh — Broken Road Infrastructure</div><div class="text">Potholes causing accidents near my children's school in RS Puram.</div></div>
                <div class="remark"><div class="author">Lakshmi Devi — No Street Lighting</div><div class="text">Women feel unsafe walking at night — please install lights urgently!</div></div>
            </div>
        `;
    }

    function logProblem(){
        const title = document.getElementById('prob-title').value;
        const zone = document.getElementById('prob-zone').value;
        const severity = document.getElementById('prob-severity').value;
        const cost = document.getElementById('prob-cost').value;
        const date = document.getElementById('prob-date').value;
        const reporter = document.getElementById('prob-reporter').value;
        const description = document.getElementById('prob-desc').value;
        const msg = document.getElementById('prob-msg');
        
        if(!title){msg.style.color='var(--coral)';msg.textContent='Please enter a problem title.';return;}
        
        // Save to Firebase
        const newProblem = {
            title: title,
            zone: zone,
            severity: severity,
            estimatedCost: cost,
            reportedDate: date,
            reportedBy: reporter,
            description: description,
            status: 'Active',
            timestamp: new Date().toISOString(),
            ngoAssigned: null
        };
        
        addDoc(collection(db, 'problems'), newProblem)
            .then((docRef) => {
                console.log('Problem saved with ID:', docRef.id);
                msg.style.color='var(--green)';
                msg.textContent='✅ Problem logged successfully! ID: ' + docRef.id;
                
                // Clear form
                document.getElementById('prob-title').value = '';
                document.getElementById('prob-zone').value = 'Zone A - Gandhipuram';
                document.getElementById('prob-severity').value = 'Medium';
                document.getElementById('prob-cost').value = '';
                document.getElementById('prob-date').value = '';
                document.getElementById('prob-reporter').value = '';
                document.getElementById('prob-desc').value = '';
                
                // Refresh problems display
                loadProblemsFromFirebase();
            })
            .catch((error) => {
                console.error('Error saving problem:', error);
                msg.style.color='var(--coral)';
                msg.textContent='❌ Error saving problem. Please try again.';
            });
    }

    function loadProblemsFromFirebase(){
        const problemsQuery = query(collection(db, 'problems'), orderBy('timestamp', 'desc'));
        getDocs(problemsQuery)
            .then((querySnapshot) => {
                const problems = [];
                querySnapshot.forEach((d) => {
                    problems.push({
                        id: d.id,
                        ...d.data()
                    });
                });
                
                // Update global PROBLEMS array
                window.PROBLEMS = problems;
                
                // Refresh displays
                if(document.getElementById('admin-screen').classList.contains('active')){
                    adminPage();
                }
                if(document.getElementById('public-screen').classList.contains('active')){
                    pubPage();
                }
                if(document.getElementById('ngo-screen').classList.contains('active')){
                    renderNgoDashboard();
                }
                
                console.log('Loaded', problems.length, 'problems from Firebase');
            })
            .catch((error) => {
                console.error('Error loading problems:', error);
            });
    }

    function renderNgoDashboard(){
        const problems = window.PROBLEMS || [];
        const ngoName = "GreenEarth Foundation"; // Current NGO
        const ngoZone = "Zone A & C"; // Current NGO zones
        
        // Filter problems for this NGO (based on zone)
        const ngoProblems = problems.filter(p => 
            p.zone && (p.zone.includes('Zone A') || p.zone.includes('Zone C'))
        );
        
        // Calculate stats
        const stats = {
            totalProblems: ngoProblems.length,
            activeProblems: ngoProblems.filter(p => p.status === 'Active').length,
            totalBudget: ngoProblems.reduce((sum, p) => sum + (parseFloat(p.estimatedCost) || 0), 0),
            avgCompletion: 65 // Placeholder - would calculate from actual progress
        };
        
        // Update dashboard HTML
        const dashboardHtml = `
            <div class="section-title">${ngoName} — Dashboard</div>
            <div class="stats-grid">
                <div class="stat-card"><div class="num">${stats.totalProblems}</div><div class="lbl">Problems Assigned</div></div>
                <div class="stat-card"><div class="num">8</div><div class="lbl">Staff Members</div></div>
                <div class="stat-card"><div class="num">₹${stats.totalBudget.toFixed(1)}L</div><div class="lbl">Budget</div></div>
                <div class="stat-card"><div class="num">${stats.avgCompletion}%</div><div class="lbl">Avg. Completion</div></div>
            </div>
            <div class="card">
                <h3>Assigned Problems & Progress</h3>
                ${ngoProblems.map((problem, index) => `
                    <div class="problem-card">
                        <div><span class="rank rank-${index + 1}">${index + 1}</span></div>
                        <div class="meta">
                            <div class="title">${problem.title} <span class="badge-sev sev-${problem.severity.toLowerCase()}">${problem.severity}</span></div>
                            <div class="sub">${problem.zone} &nbsp;|&nbsp; Est. ₹${problem.estimatedCost}L &nbsp;|&nbsp; Due: ${problem.reportedDate}</div>
                            <div class="progress-wrap" style="margin-top:8px"><div class="progress-bar progress-green" style="width:30%"></div></div>
                            <div style="font-size:0.78rem;color:var(--gray);margin-top:3px">30% complete</div>
                        </div>
                        <div class="actions"><span class="badge-status status-${problem.status.toLowerCase()}">${problem.status}</span></div>
                    </div>
                `).join('')}
                ${ngoProblems.length === 0 ? '<p style="text-align:center;color:var(--gray);padding:2rem">No problems assigned to your zones yet.</p>' : ''}
            </div>
        `;
        
        document.getElementById('ngo-ngodash').innerHTML = dashboardHtml;
    }

    function submitRemark(){
        const t = document.getElementById('rem-text').value;
        const msg = document.getElementById('rem-msg');
        if(!t){msg.style.color='var(--coral)';msg.textContent='Please write your remark.';return;}
        msg.style.color='var(--green)';
        msg.textContent='✅ Remark submitted! NGO will be notified. Thank you for your feedback.';
        document.getElementById('rem-text').value='';
    }

    // Event listeners
    document.querySelector('#admin-sidebar [data-p="map"]').addEventListener('click',()=>{
        if(!mapsInit['admin-map']){setTimeout(()=>{initMap('map',true);mapsInit['admin-map']=true;},200);}
    });

    document.querySelectorAll('#public-screen .nav-item').forEach(item=>{
        item.addEventListener('click',()=>{
            document.querySelectorAll('#public-screen .nav-item').forEach(n=>n.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

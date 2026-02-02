let scene, camera, renderer, controls;
let trex;
let isUIVisible = true;
let activeSectionIndex = -1;
const keysPressed = {};
let raptors = [];
let clock = new THREE.Clock();

const pathRadius = 60;
const trexSpeed = 0.02;
const lateralSpeed = 0.1;
const roadWidth = 12;
let trexAngle = 0;
let trexLateralOffset = 0;

let isRoaring = false;
let roarStartTime = 0;

const resumeData = [
  {
    title: "Yashswani Soni",
    content: `<h2>Yashswani Soni</h2><p><strong>Third-Year B.Tech Student | Computer Science & Engineering</strong></p><p>Passionate about leveraging technology to solve real-world problems. Actively seeking opportunities to apply my skills through internships and collaborative projects. Goal is to gain hands-on experience in software development, web development, and AI/ML.</p><p><strong>Email:</strong> <a href="mailto:yashswanisoni@gmail.com">yashswanisoni@gmail.com</a></p><p><strong>LinkedIn:</strong> <a href="https://linkedin.com/in/yashswani-soni-09646a2ab" target="_blank">linkedin.com/in/yashswani-soni-09646a2ab</a></p><p><strong>GitHub:</strong> <a href="https://github.com/yashswani" target="_blank">github.com/yashswani</a></p>`,
  },
  {
    title: "Education",
    content: `<h2>Education</h2><p><strong>Bachelor of Technology (B.Tech), Computer Science</strong></p><p><em>VIT Bhopal University | Aug 2023 - June 2027</em></p>`,
  },
  {
    title: "Experience",
    content: `<h2>Experience</h2><p><strong>Data Analyst Associate Intern | Excelerate</strong></p><p><em>July 2025 - Present</em></p><ul><li>Focused on Data Science and Data Analysis.</li></ul>`,
  },
  {
    title: "Projects",
    content: `<h2>Projects</h2><p><strong>People Counting in Crowd with Night Vision</strong></p><p><em>Sep 2024 - Jan 2025</em></p><p>Developed a project that used night vision technology to count people in a crowd.</p>`,
  },
  {
    title: "Key Achievements",
    content: `<h2>Key Achievements</h2><ul><li>Developed a machine learning model for accurate crowd counting in diverse environments.</li></ul>`,
  },
  {
    title: "Interests",
    content: `<h2>Interests</h2><ul><li>PR and Outreach team member at Software Development Club: Involved in community development through outreach programs and the promotion of software solutions.</li></ul>`,
  },
  {
    title: "Skills & Certs",
    content: `<h2>Skills & Certs</h2><p><strong>Languages:</strong> C++, HTML, CSS, JavaScript</p><h2>Certifications</h2><ul><li>NPTEL Online Certification</li><li>GEN AI Using IBM Watsonx by IBM</li></ul>`,
  },
].map((section, index, arr) => ({
  ...section,
  angle: (index / arr.length) * Math.PI * 2,
}));

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a130d);
  scene.fog = new THREE.Fog(0x1a130d, 80, 250);
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  document.getElementById("scene-container").appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffc08c, 0.6);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffa970, 0.8);
  directionalLight.position.set(-80, 100, 50);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 4096;
  directionalLight.shadow.mapSize.height = 4096;
  scene.add(directionalLight);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 10;
  controls.maxDistance = 150;

  createWorld();
  createTRex();
  createStops();
  setupUI();

  window.addEventListener("resize", onWindowResize, false);
  window.addEventListener("keydown", (e) => {
    keysPressed[e.key] = true;
    if (e.key === "Tab") {
      e.preventDefault();
      toggleUIVisibility();
    }
  });
  window.addEventListener("keyup", (e) => {
    keysPressed[e.key] = false;
  });

  document.getElementById("loading-screen").style.opacity = "0";
  setTimeout(
    () => (document.getElementById("loading-screen").style.display = "none"),
    1000
  );

  animate();
}

function createWorld() {
  const groundGeo = new THREE.PlaneGeometry(600, 600);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x6b4f38,
    roughness: 1,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const roadGeometry = new THREE.RingGeometry(
    pathRadius - roadWidth / 2,
    pathRadius + roadWidth / 2,
    128,
    1
  );
  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a301a,
    side: THREE.DoubleSide,
  });
  const road = new THREE.Mesh(roadGeometry, roadMaterial);
  road.position.y = 0.1;
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  const caveRadius = pathRadius - roadWidth / 2 - 10;
  const caveGeo = new THREE.SphereGeometry(
    caveRadius,
    32,
    32,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.5
  );
  const caveMat = new THREE.MeshStandardMaterial({
    color: 0x2d1a0a,
    side: THREE.DoubleSide,
  });
  const cave = new THREE.Mesh(caveGeo, caveMat);
  cave.position.y = 0.1;
  cave.rotation.x = -Math.PI / 2;
  scene.add(cave);
  const caveEntrance = new THREE.Mesh(
    new THREE.CircleGeometry(caveRadius, 64),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  caveEntrance.position.y = 0.11;
  caveEntrance.rotation.x = -Math.PI / 2;
  scene.add(caveEntrance);

  for (let i = 0; i < 15; i++) {
    const raptor = createRaptor();
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * (caveRadius - 8);
    raptor.position.set(
      Math.cos(angle) * radius,
      0.2,
      Math.sin(angle) * radius
    );
    raptor.rotation.y = Math.random() * Math.PI * 2;
    scene.add(raptor);
    raptors.push(raptor);
  }

  for (let i = 0; i < 120; i++) {
    const fern = createFern();
    const angle = Math.random() * Math.PI * 2;
    const radius = pathRadius + roadWidth + 10 + Math.random() * 60;
    fern.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    scene.add(fern);
  }
}

function createRaptor() {
  const raptor = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x5c4a3b,
    roughness: 0.8,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 0.8), bodyMat);
  body.position.y = 1;
  body.rotation.z = -Math.PI / 8;
  raptor.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.6), bodyMat);
  head.position.set(1.2, 1.5, 0);
  raptor.add(head);
  raptor.head = head;

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2, 8), bodyMat);
  tail.position.set(-1.5, 1.2, 0);
  tail.rotation.z = Math.PI / 2;
  raptor.add(tail);

  const clawGeo = new THREE.ConeGeometry(0.2, 0.5, 6);
  const clawMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const claw = new THREE.Mesh(clawGeo, clawMat);
  claw.position.set(0, 0.2, 0.3);
  claw.rotation.x = Math.PI / 2;
  raptor.add(claw);

  raptor.scale.set(1.2, 1.2, 1.2);
  return raptor;
}

function createFern() {
  const fern = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f6f2f });
  for (let i = 0; i < 5; i++) {
    const leafGeo = new THREE.PlaneGeometry(0.5, 4);
    const leaf = new THREE.Mesh(leafGeo, stemMat);
    leaf.position.y = 2;
    leaf.rotation.x = Math.PI / 4;
    leaf.rotation.y = (i / 5) * Math.PI * 2 + Math.random() * 0.5;
    fern.add(leaf);
  }
  return fern;
}

function createTRex() {
  trex = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x5a3a2b,
    roughness: 0.8,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.5, 4.5), bodyMat);
  body.position.y = 3;
  trex.add(body);

  const head = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), bodyMat);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 3), bodyMat);
  snout.position.z = -2;
  head.add(skull, snout);
  head.position.set(0, 4.5, -1.5);
  trex.add(head);
  trex.head = head;

  const armGeo = new THREE.CylinderGeometry(0.2, 0.1, 1, 6);
  const leftArm = new THREE.Mesh(armGeo, bodyMat);
  const rightArm = new THREE.Mesh(armGeo, bodyMat);
  leftArm.position.set(-1.3, 3.5, -1);
  rightArm.position.set(1.3, 3.5, -1);
  trex.add(leftArm, rightArm);

  const legGeo = new THREE.CylinderGeometry(0.6, 0.4, 4.5, 8);
  trex.leftLeg = new THREE.Mesh(legGeo, bodyMat);
  trex.rightLeg = new THREE.Mesh(legGeo, bodyMat);
  trex.leftLeg.position.set(-1.2, 1.8, 1);
  trex.rightLeg.position.set(1.2, 1.8, 1);
  trex.add(trex.leftLeg, trex.rightLeg);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 8), bodyMat);
  tail.position.set(0, 2.5, 4.5);
  tail.rotation.x = -Math.PI / 5;
  trex.add(tail);

  trex.scale.set(0.5, 0.5, 0.5);
  scene.add(trex);
}

function createStops() {
  resumeData.forEach((section) => {
    const stopGroup = new THREE.Group();
    const platformGeo = new THREE.BoxGeometry(18, 0.4, 18);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = 0.1;
    stopGroup.add(platform);

    const loader = new THREE.FontLoader();
    loader.load(
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/fonts/helvetiker_bold.typeface.json",
      function (font) {
        const textGeo = new THREE.TextGeometry(section.title, {
          font: font,
          size: 1.2,
          height: 0.2,
        });
        const textMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const textMesh = new THREE.Mesh(textGeo, textMat);
        textMesh.geometry.computeBoundingBox();
        textMesh.position.set(-textMesh.geometry.boundingBox.max.x / 2, 1, 7);
        stopGroup.add(textMesh);
      }
    );

    stopGroup.position.set(
      pathRadius * Math.cos(section.angle),
      0,
      pathRadius * Math.sin(section.angle)
    );
    stopGroup.rotation.y = -section.angle;
    scene.add(stopGroup);
  });
}

function setupUI() {
  const uiContainer = document.getElementById("ui-container");
  resumeData.forEach((section, index) => {
    const panel = document.createElement("div");
    panel.id = `panel-${index}`;
    panel.className = "info-panel";
    panel.innerHTML = section.content;
    panel.style.display = "none";
    uiContainer.appendChild(panel);
  });
}

function toggleUIVisibility() {
  isUIVisible = !isUIVisible;
  const uiContainer = document.getElementById("ui-container");
  if (isUIVisible && activeSectionIndex !== -1) {
    uiContainer.style.opacity = "1";
  } else {
    uiContainer.style.opacity = "0";
  }
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function updateTRexMovement() {
  if (keysPressed["ArrowUp"]) trexAngle -= trexSpeed;
  if (keysPressed["ArrowDown"]) trexAngle += trexSpeed;
  if (keysPressed["ArrowLeft"]) trexLateralOffset -= lateralSpeed;
  if (keysPressed["ArrowRight"]) trexLateralOffset += lateralSpeed;

  const outerBoundary = roadWidth / 2 + 1;
  const innerBoundary = -roadWidth / 2 - 1;

  if (trexLateralOffset > outerBoundary) {
    window.location.href = "DinoLink.html";
    trexLateralOffset = outerBoundary;
    return;
  }

  if (trexLateralOffset < innerBoundary) {
    window.top.location.href = "T Rex vs Raptors/index.html";
    trexLateralOffset = innerBoundary;
    return;
  }
}

function playRoarSound() {
  if (isRoaring) return;

  const roarAudio = new Audio(
    "ytmp3free.cc_jurassic-park-trex-roar-rexy-best-roar-youtubemp3free.org.mp3"
  );
  roarAudio.play().catch((e) => console.error("Audio play failed:", e));

  isRoaring = true;
  roarStartTime = clock.getElapsedTime();
}

function checkProximity() {
  const activationAngle = 0.2;
  let sectionToShow = -1;

  const twoPi = Math.PI * 2;
  const normalizedAngle = ((trexAngle % twoPi) + twoPi) % twoPi;

  for (let i = 0; i < resumeData.length; i++) {
    const sectionAngle = resumeData[i].angle;
    let diff = Math.abs(normalizedAngle - sectionAngle);
    let dist = Math.min(diff, twoPi - diff);

    if (dist < activationAngle) {
      sectionToShow = i;
      break;
    }
  }

  if (sectionToShow !== activeSectionIndex) {
    if (sectionToShow !== -1) {
      playRoarSound();
    }
    const uiContainer = document.getElementById("ui-container");
    if (activeSectionIndex !== -1) {
      const oldPanel = document.getElementById(`panel-${activeSectionIndex}`);
      if (oldPanel) oldPanel.style.display = "none";
    }
    if (sectionToShow !== -1) {
      const newPanel = document.getElementById(`panel-${sectionToShow}`);
      if (newPanel) {
        newPanel.style.display = "block";
        if (isUIVisible) uiContainer.style.opacity = 1;
      }
    } else {
      uiContainer.style.opacity = 0;
    }
    activeSectionIndex = sectionToShow;
  }
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const elapsedTime = clock.getElapsedTime();

  updateTRexMovement();
  checkProximity();

  const currentRadius = pathRadius + trexLateralOffset;
  trex.position.x = currentRadius * Math.cos(trexAngle);
  trex.position.z = currentRadius * Math.sin(trexAngle);
  trex.rotation.y = -trexAngle;

  const runAmplitude = 0.5;
  const runSpeed = 15;
  if (keysPressed["ArrowUp"] || keysPressed["ArrowDown"]) {
    trex.leftLeg.position.y =
      1.8 + Math.sin(elapsedTime * runSpeed) * runAmplitude;
    trex.rightLeg.position.y =
      1.8 - Math.sin(elapsedTime * runSpeed) * runAmplitude;
    trex.rotation.z = Math.sin(elapsedTime * runSpeed * 0.5) * 0.05;
  }

  if (isRoaring && trex.head) {
    const roarDuration = 1.0;
    const timeSinceRoar = elapsedTime - roarStartTime;

    if (timeSinceRoar < roarDuration) {
      const roarAngle =
        Math.sin((timeSinceRoar / roarDuration) * Math.PI) * -0.6;
      trex.head.rotation.x = roarAngle;
    } else {
      isRoaring = false;
      trex.head.rotation.x = 0;
    }
  }

  raptors.forEach((raptor, i) => {
    if (raptor.head) {
      raptor.head.rotation.y = Math.sin(elapsedTime * 2 + i) * 0.4;
    }
  });

  const cameraOffset = new THREE.Vector3(
    20 * Math.cos(trexAngle + Math.PI / 2),
    12,
    20 * Math.sin(trexAngle + Math.PI / 2)
  );
  const desiredCameraPosition = trex.position.clone().add(cameraOffset);
  const desiredTargetPosition = trex.position
    .clone()
    .add(new THREE.Vector3(0, 4, 0));

  camera.position.lerp(desiredCameraPosition, 0.05);
  controls.target.lerp(desiredTargetPosition, 0.05);

  controls.update();
  renderer.render(scene, camera);
}

init();

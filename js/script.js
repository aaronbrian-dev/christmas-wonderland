
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

/* =========================================
   CHRISTMAS WONDERLAND
   INTERACTIVE PARTICLE CHRISTMAS TREE
   EMERALD GREEN • GOLDEN WHITE
========================================= */


/* =========================================
   1. SNOW ENGINE
========================================= */

const snowCanvas = document.getElementById("snow-canvas");
const snowCtx = snowCanvas?.getContext("2d");

let snowWidth = 0;
let snowHeight = 0;
let snowParticles = [];
let wind = 0;
let windTarget = 0;

function resizeSnow() {
    if (!snowCanvas || !snowCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    snowWidth = window.innerWidth;
    snowHeight = window.innerHeight;

    snowCanvas.width = snowWidth * dpr;
    snowCanvas.height = snowHeight * dpr;

    snowCanvas.style.width = `${snowWidth}px`;
    snowCanvas.style.height = `${snowHeight}px`;

    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

class Snowflake {
    constructor() {
        this.reset(true);
    }

    reset(initial = false) {
        this.x = Math.random() * snowWidth;
        this.y = initial ? Math.random() * snowHeight : -10;
        this.radius = Math.random() * 2 + 0.4;
        this.speed = Math.random() * 1.3 + 0.35;
        this.drift = Math.random() * 0.6 - 0.3;
        this.opacity = Math.random() * 0.65 + 0.2;
        this.phase = Math.random() * Math.PI * 2;
    }

    update(time) {
        this.phase += 0.012;

        this.x += this.drift + wind +
            Math.sin(this.phase + time * 0.0003) * 0.4;

        this.y += this.speed;

        if (this.y > snowHeight + 10) this.reset();

        if (this.x > snowWidth + 10) this.x = -10;
        if (this.x < -10) this.x = snowWidth + 10;
    }

    draw() {
        snowCtx.save();

        snowCtx.globalAlpha = this.opacity;
        snowCtx.fillStyle = "#ffffff";
        snowCtx.shadowBlur = this.radius > 1.8 ? 8 : 0;
        snowCtx.shadowColor = "#ffffff";

        snowCtx.beginPath();
        snowCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        snowCtx.fill();

        snowCtx.restore();
    }
}

function createSnow() {
    snowParticles = [];

    for (let i = 0; i < 220; i++) {
        snowParticles.push(new Snowflake());
    }
}

function animateSnow(time = 0) {
    if (!snowCtx) return;

    snowCtx.clearRect(0, 0, snowWidth, snowHeight);

    wind += (windTarget - wind) * 0.003;

    snowParticles.forEach(particle => {
        particle.update(time);
        particle.draw();
    });

    requestAnimationFrame(animateSnow);
}

function updateWind() {
    windTarget = (Math.random() - 0.5) * 0.5;
    setTimeout(updateWind, 5000);
}


/* =========================================
   2. THREE.JS SCENE
========================================= */

const container = document.getElementById("tree-container");

if (!container) {
    throw new Error("Element #tree-container tidak ditemukan!");
}

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 4.2, 15.2);
camera.lookAt(0, 3.8, 0);

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);


/* =========================================
   3. LIGHTING
========================================= */

scene.add(
    new THREE.AmbientLight(0xffffff, 1.2)
);

const goldLight = new THREE.PointLight(
    0xffd58a,
    45,
    18
);

goldLight.position.set(0, 5, 4);
scene.add(goldLight);


/* =========================================
   4. PARTICLE TREE CONFIGURATION
========================================= */

const TREE_PARTICLES = 2600;
const LED_PARTICLES = 900;
const TOTAL_PARTICLES = TREE_PARTICLES + LED_PARTICLES;
const SPIRAL_TURNS = 4;
const SPIRAL_PHASE = Math.PI / 2;
const SPIRAL_FLOW_SPEED = 0.12;
const SPIRAL_BOTTOM_Y = 0.95;
const SPIRAL_HEIGHT = 6.45;
let treeAnimationStartedAt = null;

const treeGeometry = new THREE.BufferGeometry();
const detailedTree = new THREE.Group();
scene.add(detailedTree);
detailedTree.visible = false;

const positions = new Float32Array(TOTAL_PARTICLES * 3);
const targets = new Float32Array(TOTAL_PARTICLES * 3);
const colors = new Float32Array(TOTAL_PARTICLES * 3);
const baseColors = new Float32Array(TOTAL_PARTICLES * 3);

const greenPalette = [
    new THREE.Color(0x073b2d),
    new THREE.Color(0x0b5138),
    new THREE.Color(0x126344),
    new THREE.Color(0x1a7450)
];

const goldColor = new THREE.Color(0xffd477);

const random = Math.random;


/* =========================================
   5. CREATE GREEN TREE PARTICLES
========================================= */

for (let i = 0; i < TREE_PARTICLES; i++) {

    const progress = random();

    const y = 0.45 + progress * 7.2;

    const maxRadius = 3.15 * Math.pow(1 - progress, 0.88);

    // Dense inner tree with a visible outer silhouette
    const radius = Math.sqrt(random()) * maxRadius;

    const angle = random() * Math.PI * 2;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    targets[i * 3] = x;
    targets[i * 3 + 1] = y;
    targets[i * 3 + 2] = z;

    // Begin scattered around the scene
    positions[i * 3] = x + (random() - 0.5) * 9;
    positions[i * 3 + 1] = y + (random() - 0.5) * 9;
    positions[i * 3 + 2] = z + (random() - 0.5) * 7;

    const green = greenPalette[
        Math.floor(random() * greenPalette.length)
    ];

    const variation = 0.65 + random() * 0.55;

    baseColors[i * 3] = green.r * variation;
    baseColors[i * 3 + 1] = green.g * variation;
    baseColors[i * 3 + 2] = green.b * variation;

    colors[i * 3] = baseColors[i * 3];
    colors[i * 3 + 1] = baseColors[i * 3 + 1];
    colors[i * 3 + 2] = baseColors[i * 3 + 2];
}


/* =========================================
   6. GOLDEN LED SPIRAL
========================================= */

for (let i = 0; i < LED_PARTICLES; i++) {

    const index = TREE_PARTICLES + i;

    const progress = i / LED_PARTICLES;

    const y = SPIRAL_BOTTOM_Y + progress * SPIRAL_HEIGHT;

    const angle = progress * Math.PI * 2 * SPIRAL_TURNS + SPIRAL_PHASE;

    const radius = 3.05 * Math.pow(1 - progress, 0.88);

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    targets[index * 3] = x;
    targets[index * 3 + 1] = y;
    targets[index * 3 + 2] = z;

    positions[index * 3] = x + (random() - 0.5) * 9;
    positions[index * 3 + 1] = y + (random() - 0.5) * 9;
    positions[index * 3 + 2] = z + (random() - 0.5) * 7;

    baseColors[index * 3] = goldColor.r;
    baseColors[index * 3 + 1] = goldColor.g;
    baseColors[index * 3 + 2] = goldColor.b;

    colors[index * 3] = goldColor.r;
    colors[index * 3 + 1] = goldColor.g;
    colors[index * 3 + 2] = goldColor.b;
}


/* =========================================
   7. PARTICLE MATERIAL
========================================= */

treeGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
);

treeGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors, 3)
);

const treeMaterial = new THREE.PointsMaterial({
    size: 0.042,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
});

const particleTree = new THREE.Points(
    treeGeometry,
    treeMaterial
);

scene.add(particleTree);
particleTree.visible = false;

const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.2, 6.8, 8),
    new THREE.MeshStandardMaterial({
        color: 0x39251a,
        roughness: 1
    })
);
trunk.position.y = 3.8;
detailedTree.add(trunk);

const up = new THREE.Vector3(0, 1, 0);
const boughGeometry = new THREE.ConeGeometry(0.4, 1, 7, 1);
const boughMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1
});
const boughCount = 640;
const boughs = new THREE.InstancedMesh(
    boughGeometry,
    boughMaterial,
    boughCount
);
const boughDummy = new THREE.Object3D();
const boughColors = [
    new THREE.Color(0x062c1e),
    new THREE.Color(0x0a3b28),
    new THREE.Color(0x10452e),
    new THREE.Color(0x164b31)
];
let boughIndex = 0;

for (let tier = 0; tier < 19; tier++) {
    const progress = tier / 20;
    const y = 0.72 + progress * 6.75;
    const branchLength = 3.18 * Math.pow(1 - progress, 0.88);
    const branchCount = Math.max(6, Math.round(24 * (1 - progress * 0.82)));

    for (let branch = 0; branch < branchCount && boughIndex < boughCount; branch++) {
        const angle = (branch / branchCount) * Math.PI * 2 +
            (tier % 2) * 0.17;
        const direction = new THREE.Vector3(
            Math.cos(angle),
            -0.2 - Math.random() * 0.18,
            Math.sin(angle)
        ).normalize();
        const length = branchLength * (0.82 + Math.random() * 0.18);

        boughDummy.position.set(
            direction.x * length * 0.5,
            y + direction.y * length * 0.5,
            direction.z * length * 0.5
        );
        boughDummy.quaternion.setFromUnitVectors(up, direction);
        boughDummy.scale.set(
            0.75 + Math.random() * 0.55,
            length,
            0.75 + Math.random() * 0.55
        );
        boughDummy.updateMatrix();
        boughs.setMatrixAt(boughIndex, boughDummy.matrix);
        boughs.setColorAt(
            boughIndex,
            boughColors[Math.floor(Math.random() * boughColors.length)]
        );
        boughIndex++;
    }
}

boughs.count = boughIndex;
boughs.instanceMatrix.needsUpdate = true;
if (boughs.instanceColor) {
    boughs.instanceColor.needsUpdate = true;
}
detailedTree.add(boughs);

const needleGeometry = new THREE.ConeGeometry(0.032, 0.32, 5);
const needleMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    vertexColors: false
});
const needleInstances = 7000;
const needles = new THREE.InstancedMesh(
    needleGeometry,
    needleMaterial,
    needleInstances
);
const needleDummy = new THREE.Object3D();
const needleColors = [
    new THREE.Color(0x062b20),
    new THREE.Color(0x0a3b28),
    new THREE.Color(0x104a30),
    new THREE.Color(0x174c32)
];
const needleDirection = new THREE.Vector3();
let needleIndex = 0;

for (let tier = 0; tier < 19; tier++) {
    const progress = tier / 20;
    const y = 0.72 + progress * 6.75;
    const radius = 3.15 * Math.pow(1 - progress, 0.88) + 0.08;
    const branchCount = Math.max(6, Math.round(24 * (1 - progress * 0.82)));

    for (let branch = 0; branch < branchCount; branch++) {
        const angle = (branch / branchCount) * Math.PI * 2 +
            (tier % 2) * 0.19;
        const radialX = Math.cos(angle);
        const radialZ = Math.sin(angle);
        const branchLength = radius * (0.78 + Math.random() * 0.18);
        const sprays = 16;

        for (let spray = 0; spray < sprays && needleIndex < needleInstances; spray++) {
            const along = 0.12 + (spray / sprays) * 0.88;
            const spread = (Math.random() - 0.5) * 0.13;
            const radial = branchLength * along;
            const needleY = y - along * branchLength * 0.2 +
                (Math.random() - 0.5) * 0.16;

            needleDummy.position.set(
                radialX * radial - radialZ * spread,
                needleY,
                radialZ * radial + radialX * spread
            );

            needleDirection.set(
                radialX * (0.72 + Math.random() * 0.25) - radialZ * spread * 1.5,
                -0.15 - Math.random() * 0.35,
                radialZ * (0.72 + Math.random() * 0.25) + radialX * spread * 1.5
            ).normalize();
            needleDummy.quaternion.setFromUnitVectors(up, needleDirection);
            needleDummy.rotateY(Math.random() * Math.PI * 2);
            needleDummy.scale.set(
                0.7 + Math.random() * 0.65,
                0.65 + Math.random() * 1.05,
                0.7 + Math.random() * 0.65
            );
            needleDummy.updateMatrix();
            needles.setMatrixAt(needleIndex, needleDummy.matrix);
            needles.setColorAt(
                needleIndex,
                needleColors[Math.floor(Math.random() * needleColors.length)]
            );
            needleIndex++;
        }
    }
}

needles.count = needleIndex;
needles.instanceMatrix.needsUpdate = true;
if (needles.instanceColor) {
    needles.instanceColor.needsUpdate = true;
}
detailedTree.add(needles);

const ornamentGroup = new THREE.Group();
detailedTree.add(ornamentGroup);

const ornamentGeometry = new THREE.SphereGeometry(0.06, 20, 20);
const ornamentMaterials = [
    new THREE.MeshPhysicalMaterial({
        color: 0xffc857,
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: 0x5c3500,
        emissiveIntensity: 0.28
    }),
    new THREE.MeshPhysicalMaterial({
        color: 0xffe5a0,
        metalness: 0.28,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: 0x684400,
        emissiveIntensity: 0.24
    }),
    new THREE.MeshPhysicalMaterial({
        color: 0xfff0cc,
        metalness: 0.12,
        roughness: 0.18,
        clearcoat: 1,
        emissive: 0x5c420e,
        emissiveIntensity: 0.18
    })
];

const ornamentRows = [3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3];

ornamentRows.forEach((count, rowIndex) => {
    const progress = (rowIndex + 0.5) / ornamentRows.length;
    const radius = 3.1 * Math.pow(1 - progress, 0.88) * 0.88;

    for (let column = 0; column < count; column++) {
        const angle = -1.42 + ((column + 0.5) / count) * 2.84 +
            (Math.random() - 0.5) * 0.28;
        const ornament = new THREE.Mesh(
            ornamentGeometry,
            ornamentMaterials[(rowIndex + column) % ornamentMaterials.length]
        );

        ornament.position.set(
            Math.sin(angle) * radius,
            0.72 + progress * 6.75 + (Math.random() - 0.5) * 0.38,
            Math.cos(angle) * radius
        );
        ornament.scale.setScalar(0.72 + Math.random() * 0.85);

        ornamentGroup.add(ornament);
    }
});

const fairyLightCount = 240;
const fairyLightPositions = new Float32Array(fairyLightCount * 3);
const fairyLightColors = new Float32Array(fairyLightCount * 3);
const warmLightPalette = [
    new THREE.Color(0xffc252),
    new THREE.Color(0xffdf91),
    new THREE.Color(0xfff0c4)
];

for (let i = 0; i < fairyLightCount; i++) {
    const progress = (i + Math.random() * 0.6) / fairyLightCount;
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.0 * Math.pow(1 - progress, 0.88) *
        (0.78 + Math.random() * 0.25);
    const index = i * 3;
    const lightColor = warmLightPalette[
        Math.floor(Math.random() * warmLightPalette.length)
    ];

    fairyLightPositions[index] = Math.cos(angle) * radius;
    fairyLightPositions[index + 1] = 0.72 + progress * 6.75;
    fairyLightPositions[index + 2] = Math.sin(angle) * radius;
    fairyLightColors[index] = lightColor.r;
    fairyLightColors[index + 1] = lightColor.g;
    fairyLightColors[index + 2] = lightColor.b;
}

const fairyLightGeometry = new THREE.BufferGeometry();
fairyLightGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(fairyLightPositions, 3)
);
fairyLightGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(fairyLightColors, 3)
);
const fairyLights = new THREE.Points(
    fairyLightGeometry,
    new THREE.PointsMaterial({
        size: 0.09,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    })
);
detailedTree.add(fairyLights);

const SPIRAL_TUBULAR_SEGMENTS = 2200;
const SPIRAL_RADIAL_SEGMENTS = 6;
const SPIRAL_REVEAL_DELAY = 0.25;
const SPIRAL_REVEAL_DURATION = 8.5;

class GoldenSpiralCurve extends THREE.Curve {
    getPoint(progress, target = new THREE.Vector3()) {
        const treeProgress = 1 - progress;
        const angle =
            treeProgress * Math.PI * 2 * SPIRAL_TURNS + SPIRAL_PHASE;
        const radius = 3.05 * Math.pow(1 - treeProgress, 0.88);

        return target.set(
            Math.cos(angle) * radius,
            SPIRAL_BOTTOM_Y + treeProgress * SPIRAL_HEIGHT,
            Math.sin(angle) * radius
        );
    }
}

const spiralGeometry = new THREE.TubeGeometry(
    new GoldenSpiralCurve(),
    SPIRAL_TUBULAR_SEGMENTS,
    0.025,
    SPIRAL_RADIAL_SEGMENTS,
    false
);
spiralGeometry.setDrawRange(0, 0);

const spiralColorValues = new Float32Array(
    spiralGeometry.attributes.position.count * 3
);

spiralGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(spiralColorValues, 3)
);

const spiralMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
});

const goldenSpiral = new THREE.Mesh(spiralGeometry, spiralMaterial);
scene.add(goldenSpiral);


/* =========================================
   8. CHRISTMAS STAR
========================================= */

const star = new THREE.Group();

const starShape = new THREE.Shape();

for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? 0.36 : 0.16;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) {
        starShape.moveTo(x, y);
    } else {
        starShape.lineTo(x, y);
    }
}

starShape.closePath();

const starHalo = new THREE.Mesh(
    new THREE.ShapeGeometry(starShape),
    new THREE.MeshBasicMaterial({
        color: 0xffbf42,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
    })
);
starHalo.scale.setScalar(1.9);
starHalo.position.z = -0.035;
star.add(starHalo);

const starMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, {
        depth: 0.07,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 2,
        steps: 1
    }),
    new THREE.MeshPhysicalMaterial({
        color: 0xffefb0,
        metalness: 0.38,
        roughness: 0.2,
        clearcoat: 1,
        emissive: 0xffb521,
        emissiveIntensity: 0.85
    })
);

star.add(starMesh);

const starFlareMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffe0,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const verticalFlare = new THREE.Mesh(
    new THREE.PlaneGeometry(0.035, 0.9),
    starFlareMaterial
);
verticalFlare.position.z = 0.12;
star.add(verticalFlare);
const horizontalFlare = new THREE.Mesh(
    new THREE.PlaneGeometry(0.65, 0.025),
    starFlareMaterial
);
horizontalFlare.position.z = 0.12;
star.add(horizontalFlare);

const starGlow = new THREE.PointLight(
    0xffd477,
    30,
    5
);

star.add(starGlow);

const leader = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.9, 8),
    new THREE.MeshStandardMaterial({
        color: 0x0a3b28,
        roughness: 0.9
    })
);
leader.position.y = 7.3;
detailedTree.add(leader);

star.position.set(0, 8.22, 0);

scene.add(star);
star.visible = false;


/* =========================================
   9. MOUSE INTERACTION
========================================= */

const mouse = new THREE.Vector2(999, 999);

const raycaster = new THREE.Raycaster();

const interactionPlane = new THREE.Plane(
    new THREE.Vector3(0, 0, 1),
    0
);

const mouseWorld = new THREE.Vector3();

let pointerActive = false;

container.addEventListener("pointermove", event => {

    const rect = container.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    pointerActive = true;
});

container.addEventListener("pointerleave", () => {
    pointerActive = false;
});


/* =========================================
   10. PARTICLE FORMATION
========================================= */

const clock = new THREE.Clock();

const FORMATION_DURATION = 4.5;

const smoothstep = t => t * t * (3 - 2 * t);


/* =========================================
   11. ANIMATION ENGINE
========================================= */

function animateTree() {

    requestAnimationFrame(animateTree);

    const time = clock.getElapsedTime();
    const animationElapsed = treeAnimationStartedAt === null
        ? 0
        : Math.max(0, time - treeAnimationStartedAt);

    const progress = Math.min(
        animationElapsed / FORMATION_DURATION,
        1
    );

    const eased = smoothstep(progress);
    detailedTree.scale.setScalar(Math.max(0.001, eased));

    const positionAttribute = treeGeometry.attributes.position;
    const colorAttribute = treeGeometry.attributes.color;

    const currentPositions = positionAttribute.array;
    const currentColors = colorAttribute.array;
    const spiralWaveProgress = (animationElapsed * SPIRAL_FLOW_SPEED) % 1;
    const ledWaveProgress = 1 - spiralWaveProgress;
    const revealElapsed = animationElapsed;
    const spiralDrawProgress = smoothstep(Math.min(
        1,
        Math.max(0, (revealElapsed - SPIRAL_REVEAL_DELAY) / SPIRAL_REVEAL_DURATION)
    ));

    const revealedSegments = Math.floor(
        SPIRAL_TUBULAR_SEGMENTS * spiralDrawProgress
    );

    spiralGeometry.setDrawRange(
        0,
        revealedSegments * SPIRAL_RADIAL_SEGMENTS * 6
    );

    // Mouse position in world space
    if (pointerActive) {
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(interactionPlane, mouseWorld);
    }

    // Build and animate particles
    for (let i = 0; i < TOTAL_PARTICLES; i++) {

        const index = i * 3;

        const targetX = targets[index];
        const targetY = targets[index + 1];
        const targetZ = targets[index + 2];

        currentPositions[index] =
            positions[index] +
            (targetX - positions[index]) * eased;

        currentPositions[index + 1] =
            positions[index + 1] +
            (targetY - positions[index + 1]) * eased;

        currentPositions[index + 2] =
            positions[index + 2] +
            (targetZ - positions[index + 2]) * eased;

        // Gentle floating motion
        const floating = Math.sin(time * 1.5 + i * 0.08) * 0.012;

        currentPositions[index + 1] += floating * eased;

        // LED twinkle
        const isLED = i >= TREE_PARTICLES;

        const ledProgress = isLED
            ? (i - TREE_PARTICLES) / LED_PARTICLES
            : 0;
        const travelingGlow = isLED
            ? Math.exp(-Math.abs(ledProgress - ledWaveProgress) * 28)
            : 0;

        let brightness = isLED
            ? 0.5 + Math.sin(time * 3.5 + i * 0.17) * 0.1 + travelingGlow * 1.3
            : 1;

        // Mouse glow interaction
        let mouseGlow = 0;

        if (pointerActive && progress >= 1) {

            const dx = currentPositions[index] - mouseWorld.x;
            const dy = currentPositions[index + 1] - mouseWorld.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            mouseGlow = Math.max(0, 1 - distance / 1.5);
            mouseGlow = mouseGlow * mouseGlow;
        }

        const originalR = baseColors[index];
        const originalG = baseColors[index + 1];
        const originalB = baseColors[index + 2];

        const glowStrength = mouseGlow * 1.8;

        currentColors[index] =
            Math.min(1, originalR * brightness + glowStrength);

        currentColors[index + 1] =
            Math.min(1, originalG * brightness + glowStrength * 0.78);

        currentColors[index + 2] =
            Math.min(1, originalB * brightness + glowStrength * 0.35);
    }

    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;

    const currentSpiralColors = spiralGeometry.attributes.color.array;
    const verticesPerRing = SPIRAL_RADIAL_SEGMENTS + 1;

    for (let vertex = 0; vertex < spiralGeometry.attributes.position.count; vertex++) {
        const progress = Math.floor(vertex / verticesPerRing) /
            SPIRAL_TUBULAR_SEGMENTS;
        const travelingGlow = Math.exp(
            -Math.abs(progress - spiralWaveProgress) * 28
        );
        const intensity = 0.3 + travelingGlow * 0.55;
        const index = vertex * 3;

        currentSpiralColors[index] = goldColor.r * intensity;
        currentSpiralColors[index + 1] = goldColor.g * intensity;
        currentSpiralColors[index + 2] = goldColor.b * intensity;
    }

    spiralGeometry.attributes.color.needsUpdate = true;

    // Tree slowly rotates
    particleTree.rotation.y = Math.sin(time * 0.15) * 0.045;
    detailedTree.rotation.y = particleTree.rotation.y;
    goldenSpiral.rotation.y = particleTree.rotation.y;

    const starScale = 1 + Math.sin(animationElapsed * 2.2) * 0.09;

    star.scale.setScalar(starScale);

    starGlow.intensity = 25 + Math.sin(animationElapsed * 3) * 8;

    // Soft camera movement
    camera.position.x = Math.sin(time * 0.12) * 0.18;
    camera.lookAt(0, 3.8, 0);

    renderer.render(scene, camera);
}


/* =========================================
   12. RESPONSIVE
========================================= */

function resizeRenderer() {

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );
}

window.addEventListener("resize", () => {
    resizeSnow();
    resizeRenderer();
});

const scrollMotionTargets = document.querySelectorAll(
    "#christmas-message .message-container > :not(.message-cards):not(.christmas-note), " +
    "#christmas-message .message-card, " +
    "#christmas-message .christmas-note > *, " +
    "#tree-section .tree-heading, " +
    "#tree-section .tree-bottom-text"
);

if (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    "IntersectionObserver" in window
) {
    document.body.classList.add("motion-ready");

    scrollMotionTargets.forEach(target => {
        target.classList.add("motion-reveal");

        if (target.classList.contains("message-card")) {
            const cardIndex = Array.prototype.indexOf.call(
                target.parentElement.children,
                target
            );
            target.style.setProperty("--motion-delay", `${cardIndex * 130}ms`);
        } else if (target.parentElement.classList.contains("christmas-note")) {
            const noteIndex = Array.prototype.indexOf.call(
                target.parentElement.children,
                target
            );
            target.style.setProperty("--motion-delay", `${noteIndex * 70}ms`);
        }
    });

    const scrollMotionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-visible");
            scrollMotionObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
    });

    scrollMotionTargets.forEach(target => scrollMotionObserver.observe(target));
}


/* =========================================
   13. ENTER CHRISTMAS WORLD
========================================= */

const enterButton = document.getElementById("enter-world");

const treeBottomText = document.querySelector(".tree-bottom-text");

if (treeBottomText) {
    let treeWasVisible = false;

    const treeAnimationObserver = new IntersectionObserver(entries => {
        const isVisible = entries.some(entry => entry.isIntersecting);

        if (isVisible && !treeWasVisible) {
            treeAnimationStartedAt = clock.getElapsedTime();
            particleTree.visible = true;
            detailedTree.visible = true;
            star.visible = true;
        }

        treeWasVisible = isVisible;
    }, { threshold: 0.8 });

    treeAnimationObserver.observe(treeBottomText);
}

// ========================================
// CHRISTMAS MUSIC PLAYER
// ========================================

let musicControlUsed = false;
let musicUnavailable = false;
const backgroundMusic = document.getElementById("background-music");

const enterButtonLabel = enterButton
    ? enterButton.querySelector(".enter-button-label")
    : null;

function setMusicButtonLabel(label) {
    if (!enterButtonLabel) return;

    enterButtonLabel.textContent = label;
    enterButton.setAttribute("aria-busy", String(label === "LOADING MUSIC..."));
}

function markMusicUnavailable(error) {
    musicUnavailable = true;
    if (enterButton) {
        enterButton.classList.remove("playing");
        enterButton.setAttribute("aria-pressed", "false");
    }
    setMusicButtonLabel("MUSIC UNAVAILABLE");
    console.error("Christmas music could not be played.", error);
}

function toggleChristmasMusic() {
    if (!backgroundMusic || backgroundMusic.error) {
        markMusicUnavailable(backgroundMusic && backgroundMusic.error);
        return;
    }

    musicControlUsed = true;

    if (backgroundMusic.paused) {
        if (backgroundMusic.ended) {
            backgroundMusic.currentTime = 0;
        }

        setMusicButtonLabel("LOADING MUSIC...");
        backgroundMusic.play().catch(error => {
            if (error.name === "AbortError") return;
            if (musicUnavailable) return;

            if (error.name === "NotAllowedError") {
                setMusicButtonLabel("TAP TO PLAY MUSIC");
                console.warn("Browser blocked music playback; press ENTER to try again.");
                return;
            }

            markMusicUnavailable(error);
        });
    } else {
        backgroundMusic.pause();
    }
}

if (backgroundMusic) {
    backgroundMusic.addEventListener("playing", () => {
        if (musicUnavailable) return;
        if (enterButton) {
            enterButton.classList.add("playing");
            enterButton.setAttribute("aria-pressed", "true");
            enterButton.setAttribute("aria-busy", "false");
        }
        setMusicButtonLabel("PAUSE CHRISTMAS MUSIC");
    });

    backgroundMusic.addEventListener("pause", () => {
        if (musicUnavailable) return;
        if (enterButton) {
            enterButton.classList.remove("playing");
            enterButton.setAttribute("aria-pressed", "false");
        }
        setMusicButtonLabel(musicControlUsed
            ? "PLAY CHRISTMAS MUSIC"
            : "ENTER THE CHRISTMAS WORLD");
    });

    backgroundMusic.addEventListener("ended", () => {
        if (musicUnavailable) return;
        if (enterButton) {
            enterButton.classList.remove("playing");
            enterButton.setAttribute("aria-pressed", "false");
        }
        setMusicButtonLabel("PLAY CHRISTMAS MUSIC");
    });

    backgroundMusic.addEventListener("error", () => {
        markMusicUnavailable(backgroundMusic.error);
    });
}

if (enterButton) {
    enterButton.addEventListener("click", () => {
        toggleChristmasMusic();
    });
}

/* =========================================
   14. INITIALIZE
========================================= */

resizeSnow();
createSnow();
updateWind();

animateSnow();
animateTree();

console.log("❄️ Snowfall activated");
console.log("🌲 Emerald particle tree activated");
console.log("✨ Golden spiral lights activated");
console.log("⭐ Christmas star activated");

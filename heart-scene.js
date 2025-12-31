/* Heart scene (adapted from provided src) */
import * as THREE from "https://cdn.skypack.dev/three@0.135.0";
import { gsap } from "https://cdn.skypack.dev/gsap@3.12.2";
import { GLTFLoader } from "https://cdn.skypack.dev/three@0.135.0/examples/jsm/loaders/GLTFLoader";

class World {
    constructor({ canvas, cameraPosition }) {
        this.parameters = { count: 1500, max: 12.5 * Math.PI, a: 2, c: 4.5 };
        this.textureLoader = new THREE.TextureLoader();
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x16000a);
        this.clock = new THREE.Clock();
        this.time = { current: 0, elapsed: 0, t0: 0, t1: 0, t: 0, frequency: 0.0005 };
        this.angle = { x: 0, z: 0 };
        this.canvas = canvas;
        this.width = window.innerWidth; this.height = window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(75, this.width / this.height, 0.1, 100);
        this.camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
        this.scene.add(this.camera);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(this.width, this.height);
        this.addToScene();
        this.listenToResize();
        this.listenToMouseMove();
        this.loop();
    }
    render() { this.renderer.render(this.scene, this.camera); }
    loop() {
        this.time.elapsed = this.clock.getElapsedTime();
        this.time.delta = (this.time.elapsed - this.time.current) * 1000;
        this.time.current = this.time.elapsed;
        if (this.heartMaterial) this.heartMaterial.uniforms.uTime.value += this.time.delta * this.time.frequency;
        if (this.model) this.model.rotation.y -= 0.0005 * this.time.delta;
        this.render();
        requestAnimationFrame(this.loop.bind(this));
    }
    listenToResize() { window.addEventListener('resize', () => { this.width = window.innerWidth; this.height = window.innerHeight; this.camera.aspect = this.width / this.height; this.camera.updateProjectionMatrix(); this.renderer.setSize(this.width, this.height); }); }
    listenToMouseMove() { window.addEventListener('mousemove', (e) => { gsap.to(this.camera.position, { x: gsap.utils.mapRange(0, window.innerWidth, 0.2, -0.2, e.clientX), y: gsap.utils.mapRange(0, window.innerHeight, 0.2, -0.2, -e.clientY), duration: 0.6 }); }); }
    addHeart() {
        this.heartMaterial = new THREE.ShaderMaterial({
            fragmentShader: document.getElementById('fragmentShader')?.textContent || '',
            vertexShader: document.getElementById('vertexShader')?.textContent || '',
            uniforms: { uTime: { value: 0 }, uSize: { value: 0.2 }, uTex: { value: this.textureLoader.load('https://assets.codepen.io/74321/heart.png') } },
            depthWrite: false, blending: THREE.AdditiveBlending, transparent: true
        });
        const count = this.parameters.count;
        const scales = new Float32Array(count);
        const colors = new Float32Array(count * 3);
        const speeds = new Float32Array(count);
        const randoms = new Float32Array(count);
        const randoms1 = new Float32Array(count);
        const colorChoices = ['white', 'red', 'pink', 'crimson', 'hotpink', '#ffb77f'];
        const squareGeometry = new THREE.PlaneGeometry(1, 1);
        this.instancedGeometry = new THREE.InstancedBufferGeometry();
        Object.keys(squareGeometry.attributes).forEach(attr => { this.instancedGeometry.attributes[attr] = squareGeometry.attributes[attr]; });
        this.instancedGeometry.index = squareGeometry.index;
        this.instancedGeometry.maxInstancedCount = count;
        for (let i = 0; i < count; i++) { const i3 = 3 * i; randoms[i] = Math.random(); randoms1[i] = Math.random(); scales[i] = Math.random() * 0.35; const color = new THREE.Color(colorChoices[Math.floor(Math.random() * colorChoices.length)]); colors[i3] = color.r; colors[i3 + 1] = color.g; colors[i3 + 2] = color.b; speeds[i] = Math.random() * this.parameters.max; }
        this.instancedGeometry.setAttribute('random', new THREE.InstancedBufferAttribute(randoms, 1));
        this.instancedGeometry.setAttribute('random1', new THREE.InstancedBufferAttribute(randoms1, 1));
        this.instancedGeometry.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
        this.instancedGeometry.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));
        this.instancedGeometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
        this.heart = new THREE.Mesh(this.instancedGeometry, this.heartMaterial);
        this.scene.add(this.heart);
    }
    async addModel() {
        try {
            const loader = new GLTFLoader();
            const gltf = await new Promise((res, rej) => loader.load('https://assets.codepen.io/74321/heart.glb', res, () => { }, rej));
            this.model = gltf.scene.children[0];
            this.model.scale.set(0.01, 0.01, 0.01);
            this.model.material = new THREE.MeshMatcapMaterial({ matcap: this.textureLoader.load('https://assets.codepen.io/74321/3.png'), color: '#ff89aC' });
            this.scene.add(this.model);
        } catch (e) { console.warn('heart model failed', e); }
    }
    addSnow() {
        this.snowMaterial = new THREE.ShaderMaterial({ fragmentShader: document.getElementById('fragmentShader1')?.textContent || '', vertexShader: document.getElementById('vertexShader1')?.textContent || '', uniforms: { uTime: { value: 0 }, uSize: { value: 0.3 }, uTex: { value: this.textureLoader.load('https://assets.codepen.io/74321/heart.png') } }, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true });
        const count = 550; const scales = new Float32Array(count); const colors = new Float32Array(count * 3); const phis = new Float32Array(count); const randoms = new Float32Array(count); const randoms1 = new Float32Array(count); const colorChoices = ['red', 'pink', 'hotpink', '#ffd39b'];
        const squareGeometry = new THREE.PlaneGeometry(1, 1);
        this.instancedGeometry = new THREE.InstancedBufferGeometry(); Object.keys(squareGeometry.attributes).forEach(attr => { this.instancedGeometry.attributes[attr] = squareGeometry.attributes[attr]; }); this.instancedGeometry.index = squareGeometry.index; this.instancedGeometry.maxInstancedCount = count;
        for (let i = 0; i < count; i++) { const phi = (Math.random() - 0.5) * 10; const i3 = 3 * i; phis[i] = phi; randoms[i] = Math.random(); randoms1[i] = Math.random(); scales[i] = Math.random() * 0.35; const color = new THREE.Color(colorChoices[Math.floor(Math.random() * colorChoices.length)]); colors[i3] = color.r; colors[i3 + 1] = color.g; colors[i3 + 2] = color.b; }
        this.instancedGeometry.setAttribute('phi', new THREE.InstancedBufferAttribute(phis, 1)); this.instancedGeometry.setAttribute('random', new THREE.InstancedBufferAttribute(randoms, 1)); this.instancedGeometry.setAttribute('random1', new THREE.InstancedBufferAttribute(randoms1, 1)); this.instancedGeometry.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1)); this.instancedGeometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
        this.snow = new THREE.Mesh(this.instancedGeometry, this.snowMaterial); this.scene.add(this.snow);
    }
    addToScene() { this.addModel(); this.addHeart(); this.addSnow(); }
}

// init when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.querySelector('canvas.webgl');
    if (!canvas) return;
    try { const world = new World({ canvas, cameraPosition: { x: 0, y: 0, z: 4.5 } }); } catch (e) { console.warn('heart world failed', e); }
});

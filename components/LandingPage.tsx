import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles, Brain, Activity, Image as ImageIcon } from 'lucide-react';
import * as THREE from 'three';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- THREE.JS SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.002); // Matches bg-slate-950

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 25;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // --- OBJECTS ---
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. The Core (User / Decision Center)
    const coreGeometry = new THREE.IcosahedronGeometry(3.5, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x6366f1, // indigo-500
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    mainGroup.add(core);

    const innerCoreGeo = new THREE.IcosahedronGeometry(1.5, 0);
    const innerCoreMat = new THREE.MeshBasicMaterial({ color: 0xa5b4fc }); // indigo-300
    const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    mainGroup.add(innerCore);

    // 2. Floating Nodes (Future Possibilities)
    const nodeCount = 30;
    const nodes: THREE.Mesh[] = [];
    const linesGroup = new THREE.Group();
    mainGroup.add(linesGroup);

    const nodeGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xc4b5fd }); // violet-300
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.15 });

    for (let i = 0; i < nodeCount; i++) {
      const mesh = new THREE.Mesh(nodeGeometry, nodeMaterial);
      
      // Distribute on a spherical shell
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;
      const radius = 10 + Math.random() * 8; // Distance from core

      mesh.position.setFromSphericalCoords(radius, phi, theta);
      mainGroup.add(mesh);
      nodes.push(mesh);

      // Connect to core
      const points = [new THREE.Vector3(0,0,0), mesh.position];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeo, lineMaterial);
      linesGroup.add(line);
    }

    // 3. Ambient Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1500;
    const starPos = new Float32Array(starCount * 3);
    for(let i=0; i<starCount*3; i++) {
      starPos[i] = (Math.random() - 0.5) * 150;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.4 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // --- ANIMATION & INTERACTION ---
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse position to -1 to 1
      mouseX = (event.clientX - window.innerWidth / 2) * 0.0005;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.0005;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      requestAnimationFrame(animate);

      // Continuous rotation
      targetRotationY += 0.001;

      // Mouse influence
      mainGroup.rotation.y += 0.05 * (mouseX + targetRotationY - mainGroup.rotation.y);
      mainGroup.rotation.x += 0.05 * (mouseY - mainGroup.rotation.x);

      // Pulse effect
      const time = Date.now() * 0.0015;
      const scale = 1 + Math.sin(time) * 0.05;
      core.scale.set(scale, scale, scale);
      innerCore.rotation.z -= 0.01;
      innerCore.rotation.x -= 0.01;

      // Rotate stars very slowly
      stars.rotation.y -= 0.0002;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden flex flex-col items-center justify-center text-white selection:bg-indigo-500 selection:text-white font-sans">
      
      {/* 3D Background Container */}
      <div ref={containerRef} className="absolute inset-0 z-0 opacity-80" />
      
      {/* Gradient Overlays for integration */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/90 pointer-events-none"></div>
      <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none mix-blend-overlay"></div>

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 flex flex-col items-center text-center space-y-10">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-md shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-fade-in-up">
           <Sparkles className="w-3 h-3 text-indigo-400" />
           <span className="text-[10px] md:text-xs font-bold text-indigo-300 tracking-[0.2em] uppercase">Powered by Gemini 3 Pro</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter leading-[1.1] animate-fade-in-up animation-delay-200 drop-shadow-2xl">
          The future is not written. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 drop-shadow-[0_0_30px_rgba(168,85,247,0.5)]">
            It is simulated.
          </span>
        </h1>

        {/* Storytelling Narrative */}
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up animation-delay-400">
          <p className="text-lg md:text-xl text-slate-300 leading-relaxed font-light drop-shadow-md">
            Every major decision splits your timeline into infinite possibilities. 
            The fear of making the wrong choice paralyzes us.
          </p>
          <p className="text-lg md:text-xl text-indigo-100 leading-relaxed font-medium drop-shadow-md">
            What if you could peek behind the curtain of time? <br />
            <strong className="text-white">RegretGPT</strong> uses advanced AI to simulate your potential futures, calculate regret risk, and visualize your life before you live it.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl pt-8 animate-fade-in-up animation-delay-400">
          {[
            { 
              icon: Brain, 
              title: "Strategic Reasoning", 
              desc: "Deep analysis of career, finance, and relationship tradeoffs.",
              color: "text-indigo-400",
              border: "group-hover:border-indigo-500/50"
            },
            { 
              icon: Activity, 
              title: "Regret Probability", 
              desc: "Quantifiable risk scores based on your personal tolerance.",
              color: "text-rose-400",
              border: "group-hover:border-rose-500/50"
            },
            { 
              icon: ImageIcon, 
              title: "Visual Snapshots", 
              desc: "AI-generated images of your future lifestyle and outcomes.",
              color: "text-emerald-400",
              border: "group-hover:border-emerald-500/50"
            }
          ].map((feature, idx) => (
            <div key={idx} className={`group p-6 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md transition-all duration-300 hover:bg-white/5 ${feature.border}`}>
              <feature.icon className={`w-8 h-8 ${feature.color} mb-4`} />
              <h3 className="text-base font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-xs text-slate-400 leading-5">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="pt-8 pb-12 animate-fade-in-up animation-delay-400">
          <button 
            onClick={onStart}
            className="group relative inline-flex items-center justify-center px-10 py-5 text-lg font-bold text-white transition-all duration-300 bg-indigo-600 rounded-full overflow-hidden hover:bg-indigo-500 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 focus:ring-offset-slate-900 shadow-[0_0_40px_rgba(79,70,229,0.4)] hover:shadow-[0_0_60px_rgba(79,70,229,0.6)]"
          >
            <span className="relative z-10 flex items-center">
              Enter the Simulator
              <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out"></div>
          </button>
          <p className="mt-6 text-[10px] text-slate-500 uppercase tracking-[0.2em] font-medium">
            Experimental AI • Decision Intelligence • Multiverse Engine
          </p>
        </div>

      </div>
    </div>
  );
};
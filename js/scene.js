/* Cena de abertura: rede de nós conectados + wireframe, reage ao scroll e ao mouse. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.js';

(function(){
  var mount = document.getElementById('openingCanvas');
  if(!mount) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 768px)').matches;

  if(reduceMotion || isMobile){
    window.__scene = { update: function(){} };
    return;
  }

  var width = mount.clientWidth, height = mount.clientHeight;

  var renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  mount.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(55, width/height, 0.1, 100);
  camera.position.set(0, 0, 11);

  var group = new THREE.Group();
  scene.add(group);

  // Node network
  var NODE_COUNT = 90;
  var positions = new Float32Array(NODE_COUNT * 3);
  var radius = 6.5;
  for(var i=0;i<NODE_COUNT;i++){
    var v = new THREE.Vector3(
      (Math.random()-0.5) * radius * 2,
      (Math.random()-0.5) * radius * 2,
      (Math.random()-0.5) * radius * 2
    );
    positions[i*3] = v.x; positions[i*3+1] = v.y; positions[i*3+2] = v.z;
  }
  var nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  var nodeMat = new THREE.PointsMaterial({ color: 0xeb883b, size: 0.055, transparent:true, opacity:0.9 });
  var points = new THREE.Points(nodeGeo, nodeMat);
  group.add(points);

  // Connections between nearby nodes
  var linePositions = [];
  var THRESH = 2.6;
  for(var a=0; a<NODE_COUNT; a++){
    for(var b=a+1; b<NODE_COUNT; b++){
      var dx = positions[a*3]-positions[b*3];
      var dy = positions[a*3+1]-positions[b*3+1];
      var dz = positions[a*3+2]-positions[b*3+2];
      var dist = Math.sqrt(dx*dx+dy*dy+dz*dz);
      if(dist < THRESH){
        linePositions.push(positions[a*3],positions[a*3+1],positions[a*3+2]);
        linePositions.push(positions[b*3],positions[b*3+1],positions[b*3+2]);
      }
    }
  }
  var lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3));
  var lineColorBase = new THREE.Color(0x2a2d3a);
  var lineColorLit = new THREE.Color(0xeb883b);
  var lineMat = new THREE.LineBasicMaterial({ color: lineColorBase.clone(), transparent:true, opacity:0.5 });
  var lines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(lines);

  // Central wireframe icosahedron — grows like a portal as scroll progresses
  var icoGeo = new THREE.IcosahedronGeometry(2.1, 1);
  var icoMat = new THREE.MeshBasicMaterial({ color:0xf3f1ea, wireframe:true, transparent:true, opacity:0.35 });
  var ico = new THREE.Mesh(icoGeo, icoMat);
  group.add(ico);

  var mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
  var fine = window.matchMedia('(pointer: fine)').matches;
  if(fine){
    window.addEventListener('mousemove', function(e){
      mouseX = (e.clientX / window.innerWidth) - 0.5;
      mouseY = (e.clientY / window.innerHeight) - 0.5;
    });
  }

  var progress = 0, targetProgress = 0;

  function update(p){ targetProgress = p; }

  function animate(){
    requestAnimationFrame(animate);
    progress += (targetProgress - progress) * 0.08;
    targetRotX += (mouseY * 0.4 - targetRotX) * 0.05;
    targetRotY += (mouseX * 0.4 - targetRotY) * 0.05;

    var spin = 0.0016 + progress * 0.01;
    group.rotation.y += spin;
    group.rotation.x = targetRotX * 0.3;
    group.rotation.y += targetRotY * 0.002;
    ico.rotation.x += 0.0022 + progress * 0.01;
    ico.rotation.y += 0.0016 + progress * 0.008;

    // Camera dolly: dramatic push-in as the user scrolls through the opening
    camera.position.z = 11 - progress * 7.6;

    // Node network stays lit through most of the scroll, fading only near the very end
    var netFade = 1 - Math.max(0, (progress - 0.75) / 0.25);
    nodeMat.opacity = 0.9 * netFade;
    lineMat.opacity = 0.55 * netFade;
    nodeMat.size = 0.055 + progress * 0.03;

    // Lines ignite from grey to purple as the story "switches on"
    lineMat.color.copy(lineColorBase).lerp(lineColorLit, Math.min(1, progress * 1.4));

    // Icosahedron grows into a portal the camera flies through, then fades out
    var icoScale = 1 + progress * 3.4;
    ico.scale.setScalar(icoScale);
    var icoFade = 1 - Math.max(0, (progress - 0.7) / 0.3);
    icoMat.opacity = 0.35 * icoFade;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', function(){
    width = mount.clientWidth; height = mount.clientHeight;
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });

  window.__scene = { update: update };
})();

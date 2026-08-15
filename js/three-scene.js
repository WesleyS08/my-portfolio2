(function(){
  // Only init in WesleyOS mode
  if(!document.documentElement.classList.contains('mode-wesley')) return;

  var isMobile=window.matchMedia('(max-width:768px)').matches;
  var heroEl=document.querySelector('.hero-splash');
  if(!heroEl||typeof THREE==='undefined') return;

  // Config
  var PARTICLE_COUNT=isMobile?60:120;
  var CONNECTION_DIST=isMobile?120:150;
  var POINT_SIZE=isMobile?1.5:2;
  var MOUSE_REPEL=isMobile?0:30;

  // Scene setup
  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(60,heroEl.offsetWidth/heroEl.offsetHeight,0.1,1000);
  camera.position.z=300;

  var renderer=new THREE.WebGLRenderer({alpha:true,antialias:false});
  renderer.setSize(heroEl.offsetWidth,heroEl.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.domElement.style.cssText='position:absolute;inset:0;z-index:0;pointer-events:none;';
  heroEl.appendChild(renderer.domElement);

  // Particles
  var positions=new Float32Array(PARTICLE_COUNT*3);
  var velocities=[];
  for(var i=0;i<PARTICLE_COUNT;i++){
    positions[i*3]=(Math.random()-0.5)*600;
    positions[i*3+1]=(Math.random()-0.5)*400;
    positions[i*3+2]=(Math.random()-0.5)*200;
    velocities.push({
      x:(Math.random()-0.5)*0.3,
      y:(Math.random()-0.5)*0.3,
      z:(Math.random()-0.5)*0.1
    });
  }

  var geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));

  var material=new THREE.PointsMaterial({
    color:0xffffff,
    size:POINT_SIZE,
    transparent:true,
    opacity:0.2,
    sizeAttenuation:true
  });

  var points=new THREE.Points(geometry,material);
  scene.add(points);

  // Connection lines
  var linePositions=new Float32Array(PARTICLE_COUNT*PARTICLE_COUNT*6);
  var lineGeometry=new THREE.BufferGeometry();
  lineGeometry.setAttribute('position',new THREE.BufferAttribute(linePositions,3));
  lineGeometry.setDrawRange(0,0);

  var lineMaterial=new THREE.LineBasicMaterial({
    color:0xffffff,
    transparent:true,
    opacity:0.07
  });

  var lines=new THREE.LineSegments(lineGeometry,lineMaterial);
  scene.add(lines);

  // Wireframe cube
  var cubeSize=isMobile?100:180;
  var cubeGeo=new THREE.BoxGeometry(cubeSize,cubeSize,cubeSize);
  var cubeMat=new THREE.MeshBasicMaterial({
    color:0xffffff,
    wireframe:true,
    transparent:true,
    opacity:isMobile?0.12:0.2
  });
  var cube=new THREE.Mesh(cubeGeo,cubeMat);
  cube.position.set(250,120,-50);
  scene.add(cube);

  // Mouse tracking
  var mouse=new THREE.Vector2(0,0);
  var mouse3D=new THREE.Vector3(0,0,0);
  var cubeTargetRotX=0;
  var cubeTargetRotY=0;

  heroEl.addEventListener('mousemove',function(e){
    var rect=heroEl.getBoundingClientRect();
    mouse.x=((e.clientX-rect.left)/rect.width)*2-1;
    mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;
    mouse3D.x=mouse.x*300;
    mouse3D.y=mouse.y*200;
    cubeTargetRotX=mouse.y*0.3;
    cubeTargetRotY=mouse.x*0.3;
  });

  // Scroll tracking for parallax
  var scrollOffset=0;
  window.addEventListener('scroll',function(){
    var heroRect=heroEl.getBoundingClientRect();
    if(heroRect.bottom>0&&heroRect.top<window.innerHeight){
      scrollOffset=window.scrollY*0.1;
    }
  },{passive:true});

  // Animation loop
  var frameId;
  function animate(){
    frameId=requestAnimationFrame(animate);

    var pos=geometry.attributes.position.array;

    // Update particle positions
    for(var i=0;i<PARTICLE_COUNT;i++){
      pos[i*3]+=velocities[i].x;
      pos[i*3+1]+=velocities[i].y;
      pos[i*3+2]+=velocities[i].z;

      // Mouse repulsion
      if(MOUSE_REPEL>0){
        var dx=pos[i*3]-mouse3D.x;
        var dy=pos[i*3+1]-mouse3D.y;
        var dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<MOUSE_REPEL&&dist>0){
          var force=(MOUSE_REPEL-dist)/MOUSE_REPEL;
          pos[i*3]+=(dx/dist)*force*2;
          pos[i*3+1]+=(dy/dist)*force*2;
        }
      }

      // Wrap around bounds
      if(pos[i*3]>300) pos[i*3]=-300;
      if(pos[i*3]<-300) pos[i*3]=300;
      if(pos[i*3+1]>200) pos[i*3+1]=-200;
      if(pos[i*3+1]<-200) pos[i*3+1]=200;
      if(pos[i*3+2]>100) pos[i*3+2]=-100;
      if(pos[i*3+2]<-100) pos[i*3+2]=100;
    }

    geometry.attributes.position.needsUpdate=true;

    // Update connections
    var lineIdx=0;
    var linePos=lineGeometry.attributes.position.array;
    for(var i=0;i<PARTICLE_COUNT;i++){
      for(var j=i+1;j<PARTICLE_COUNT;j++){
        var dx=pos[i*3]-pos[j*3];
        var dy=pos[i*3+1]-pos[j*3+1];
        var dz=pos[i*3+2]-pos[j*3+2];
        var dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if(dist<CONNECTION_DIST){
          linePos[lineIdx++]=pos[i*3];
          linePos[lineIdx++]=pos[i*3+1];
          linePos[lineIdx++]=pos[i*3+2];
          linePos[lineIdx++]=pos[j*3];
          linePos[lineIdx++]=pos[j*3+1];
          linePos[lineIdx++]=pos[j*3+2];
        }
      }
    }
    lineGeometry.setDrawRange(0,lineIdx/3);
    lineGeometry.attributes.position.needsUpdate=true;

    // Scroll parallax
    points.position.y=scrollOffset;
    lines.position.y=scrollOffset;

    // Cube rotation
    cube.rotation.x+=(cubeTargetRotX-cube.rotation.x)*0.02;
    cube.rotation.y+=0.003;
    cube.rotation.y+=(cubeTargetRotY-cube.rotation.y)*0.02;

    renderer.render(scene,camera);
  }

  animate();

  // Resize handler
  window.addEventListener('resize',function(){
    camera.aspect=heroEl.offsetWidth/heroEl.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(heroEl.offsetWidth,heroEl.offsetHeight);
    var newScale=Math.min(heroEl.offsetWidth/1400,1);
    cube.scale.set(newScale,newScale,newScale);
  });

  // Cleanup
  window.addEventListener('beforeunload',function(){
    cancelAnimationFrame(frameId);
    renderer.dispose();
    geometry.dispose();
    material.dispose();
    lineGeometry.dispose();
    lineMaterial.dispose();
    cubeGeo.dispose();
    cubeMat.dispose();
  });
})();

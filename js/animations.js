(function(){
  // ── window.PortfolioAnim: funções chamadas pelo manga.js (menu, modal, skill bars) ──
  var Anim=window.PortfolioAnim=window.PortfolioAnim||{};
  var hasMotion=!!(window.Motion&&window.Motion.animate);
  var hasAnime=typeof window.anime==='function';
  var hasGsap=!!(window.gsap&&window.ScrollTrigger);
  var hasGsapCore=!!window.gsap;
  var isWesleyMode=document.documentElement.classList.contains('mode-wesley');

  // ── Capa de volume de mangá: intro (anime.js) + abertura em flip (GSAP) ──
  // ONLY in WesleyOS mode
  var coverWrap=document.getElementById('coverWrap');
  var coverPage=document.getElementById('coverPage');
  if(isWesleyMode&&coverWrap&&coverPage){
    document.documentElement.style.overflow='hidden';

    var burstEl=coverPage.querySelector('.cover-burst');
    var badgeEl=coverPage.querySelector('.cover-vol-badge');
    var titleEl=document.getElementById('coverTitle');
    var subtitleEl=coverPage.querySelector('.cover-subtitle');
    var obiEl=coverPage.querySelector('.cover-obi');
    var hintEl=coverPage.querySelector('.cover-hint');
    var bylineEl=coverPage.querySelector('.cover-byline');
    var shadeEl=coverPage.querySelector('.cover-page-shade');

    // Quebra "WESLEY"/"SILVA" em letras animáveis individualmente
    var letters=[];
    if(titleEl){
      titleEl.innerHTML=titleEl.innerHTML.split('<br>').map(function(line){
        return line.split('').map(function(ch){
          return '<span class="cl">'+(ch===' '?'&nbsp;':ch)+'</span>';
        }).join('');
      }).join('<br>');
      letters=titleEl.querySelectorAll('.cl');
    }

    if(burstEl) burstEl.style.animation='speedline-rotate 14s linear infinite';

    var coverOpened=false;
    var autoOpenTimer=null;

    var openCover=function(){
      if(coverOpened) return;
      coverOpened=true;
      if(autoOpenTimer) clearTimeout(autoOpenTimer);
      document.documentElement.style.overflow='';
      if(hasGsapCore){
        var tl=gsap.timeline({onComplete:function(){coverWrap.style.display='none';}});
        tl.to(coverPage,{rotateY:-115,duration:1,ease:'power2.inOut'},0);
        if(shadeEl) tl.to(shadeEl,{opacity:1,duration:0.5,ease:'power1.in'},0);
      }else{
        coverWrap.style.display='none';
      }
    };

    coverPage.addEventListener('click',openCover);
    coverPage.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();openCover();}
    });

    if(hasAnime){
      anime.timeline({easing:'easeOutExpo'})
        .add({targets:burstEl,opacity:[0,0.4],scale:[0.6,1],duration:600})
        .add({targets:badgeEl,opacity:[0,1],scale:[0,1],duration:500,easing:'easeOutBack'},'-=400')
        .add({targets:letters,opacity:[0,1],translateY:[36,0],rotate:function(){return anime.random(-6,6);},duration:600,easing:'easeOutElastic(1,.6)',delay:anime.stagger(35)},'-=250')
        .add({targets:subtitleEl,opacity:[0,1],translateY:[14,0],duration:450},'-=250')
        .add({targets:obiEl,opacity:[0,1],translateY:[10,0],duration:450},'-=200')
        .add({targets:bylineEl,opacity:[0,1],duration:400},'-=200')
        .add({targets:hintEl,opacity:[0,1],duration:400,complete:function(){
          hintEl.classList.add('pulsing');
          autoOpenTimer=setTimeout(openCover,1600);
        }});
    }else{
      [burstEl,badgeEl,subtitleEl,obiEl,hintEl,bylineEl].forEach(function(el){
        if(el){el.style.opacity=1;el.style.transform='none';}
      });
      letters.forEach(function(l){l.style.opacity=1;});
      hintEl&&hintEl.classList.add('pulsing');
      autoOpenTimer=setTimeout(openCover,1800);
    }
  }

  // ── anime.js: preenchimento das barras de linguagem + brilho ao terminar ──
  Anim.fillSkillBar=function(el){
    var target=parseFloat(el.dataset.w)||0;
    if(hasAnime){
      el.style.boxShadow='0 0 0 rgba(200,16,46,0)';
      anime({
        targets:el,
        width:target+'%',
        duration:1000,
        easing:'easeOutCubic',
        complete:function(){
          anime({targets:el,boxShadow:'0 0 12px 2px rgba(200,16,46,0.7)',duration:260,direction:'alternate',loop:2,easing:'easeOutSine'});
        }
      });
    }else{
      el.style.width=target+'%';
    }
  };

  // ── Motion: modal de projeto (fade + scale) + anime.js: stagger das tags ──
  Anim.openModal=function(backdrop,modal){
    backdrop.classList.add('open');
    document.body.style.overflow='hidden';
    if(hasMotion){
      Motion.animate(backdrop,{opacity:[0,1]},{duration:0.25,easing:'ease-out'});
      Motion.animate(modal,{opacity:[0,1],transform:['scale(0.9)','scale(1)']},{duration:0.3,easing:[0.22,1,0.36,1]});
    }
    if(hasAnime){
      var tags=modal.querySelectorAll('.project-modal-tags span');
      if(tags.length){
        anime.set(tags,{opacity:0,translateY:10});
        anime({targets:tags,opacity:[0,1],translateY:[10,0],duration:350,delay:anime.stagger(60,{start:150}),easing:'easeOutQuad'});
      }
    }
  };

  Anim.closeModal=function(backdrop,modal){
    document.body.style.overflow='';
    if(hasMotion){
      Motion.animate(modal,{transform:['scale(1)','scale(0.92)']},{duration:0.2,easing:'ease-in'});
      Motion.animate(backdrop,{opacity:[1,0]},{duration:0.22,easing:'ease-in'}).finished.then(function(){
        backdrop.classList.remove('open');
      });
    }else{
      backdrop.classList.remove('open');
    }
  };

  // ── Motion: menu mobile (slide + fade) ──
  Anim.toggleMobileNav=function(nav,btn){
    if(btn.classList.contains('open')){
      Anim.closeMobileNav(nav,btn);
      return;
    }
    btn.classList.add('open');
    nav.classList.add('open');
    nav.style.display='flex';
    if(hasMotion){
      Motion.animate(nav,{opacity:[0,1],transform:['translateY(-8px)','translateY(0)']},{duration:0.25,easing:'ease-out'});
    }
  };

  Anim.closeMobileNav=function(nav,btn){
    if(!btn.classList.contains('open')) return;
    btn.classList.remove('open');
    if(hasMotion){
      Motion.animate(nav,{opacity:[1,0],transform:['translateY(0)','translateY(-8px)']},{duration:0.2,easing:'ease-in'}).finished.then(function(){
        nav.classList.remove('open');
        nav.style.display='';
      });
    }else{
      nav.classList.remove('open');
      nav.style.display='';
    }
  };

  // ── Motion: barra de progresso de scroll (suavizada) ──
  var progressEl=document.getElementById('scroll-progress');
  if(progressEl){
    var ticking=false;
    var updateProgress=function(){
      var h=document.documentElement;
      var pct=(h.scrollTop/(h.scrollHeight-h.clientHeight))*100;
      if(hasMotion){
        Motion.animate(progressEl,{width:pct+'%'},{duration:0.15,easing:'ease-out'});
      }else{
        progressEl.style.width=pct+'%';
      }
      ticking=false;
    };
    window.addEventListener('scroll',function(){
      if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}
    },{passive:true});
  }

  // ── anime.js: medidor de poder no hero (estilo scouter) ──
  // ONLY in WesleyOS mode
  if(isWesleyMode){
    var powerRing=document.getElementById('powerRingFill');
    var powerValue=document.getElementById('powerValue');
    var powerOver=document.getElementById('powerOver');
    if(powerRing&&powerValue){
    var powerTarget=9001;
    var ringLen=540;
    if(hasAnime){
      var pv={n:0};
      anime({
        targets:pv,
        n:powerTarget,
        duration:1800,
        delay:1500,
        easing:'easeOutExpo',
        update:function(){
          var n=Math.round(pv.n);
          powerValue.textContent=n.toLocaleString('pt-BR');
          powerRing.style.strokeDashoffset=ringLen*(1-Math.min(n/powerTarget,1));
        },
        complete:function(){
          if(powerOver){powerOver.style.opacity=1;powerOver.classList.add('pulsing');}
        }
      });
    }else{
      powerValue.textContent=powerTarget.toLocaleString('pt-BR');
      powerRing.style.strokeDashoffset=0;
      if(powerOver){powerOver.style.opacity=1;powerOver.classList.add('pulsing');}
    }
    }
  }

  // ── anime.js: contadores do hero ──
  // ONLY in WesleyOS mode
  if(isWesleyMode){
    document.querySelectorAll('.hero-stat-num').forEach(function(el){
      var text=el.textContent.trim();
      var match=text.match(/^(\d+)/);
      if(!match) return;
      var target=parseInt(match[1],10);
      var suffix=text.replace(match[1],'');
      el.textContent='0'+suffix;
      var delay=parseFloat(getComputedStyle(el.parentElement).animationDelay)||1.5;
      var startDelay=delay*1000+200;
      if(hasAnime){
        var counter={val:0};
        anime({
          targets:counter,
          val:target,
          duration:800,
          delay:startDelay,
          easing:'easeOutCubic',
          update:function(){el.textContent=Math.round(counter.val)+suffix;}
        });
      }else{
        setTimeout(function(){el.textContent=target+suffix;},startDelay);
      }
    });
  }

  // ── GSAP + ScrollTrigger: reveal dos painéis ao rolar ──
  if(hasGsap){
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.panel-row').forEach(function(row){
      var reveals=row.querySelectorAll('.reveal');
      if(!reveals.length) return;
      gsap.fromTo(reveals,
        {opacity:0,scale:0.97,y:30},
        {
          opacity:1,
          scale:1,
          y:0,
          duration:0.6,
          ease:'power2.out',
          stagger:0.12,
          scrollTrigger:{
            trigger:row,
            start:'top 85%',
            once:true
          }
        }
      );
    });

    // ── 3D SCROLL: Chapter Dividers, Panels, Power Scouter ──
    // ONLY in WesleyOS mode
    if(isWesleyMode){
      document.querySelectorAll('.chapter-divider').forEach(function(divider){
        var num=divider.querySelector('.chapter-divider-num');
        var title=divider.querySelector('.chapter-divider-title');
        var line=divider.querySelector('.chapter-divider-line');
        if(num){
          gsap.fromTo(num,
            {rotateY:-90,transformOrigin:'left center'},
            {rotateY:0,duration:1,ease:'power2.out',scrollTrigger:{trigger:divider,start:'top 80%',end:'top 40%',scrub:true}}
          );
        }
        if(title){
          gsap.fromTo(title,
            {translateZ:-40,opacity:0.5},
            {translateZ:0,opacity:1,duration:1,ease:'power2.out',scrollTrigger:{trigger:divider,start:'top 80%',end:'top 40%',scrub:true}}
          );
        }
        if(line){
          gsap.fromTo(line,
            {scaleX:0,transformOrigin:'left center'},
            {scaleX:1,duration:1,ease:'power2.out',scrollTrigger:{trigger:divider,start:'top 80%',end:'top 40%',scrub:true}}
          );
        }
      });

      document.querySelectorAll('.panel').forEach(function(panel){
        gsap.fromTo(panel,
          {rotateX:2,translateZ:-30,transformOrigin:'center bottom'},
          {rotateX:0,translateZ:0,duration:1,ease:'none',scrollTrigger:{trigger:panel,start:'top 90%',end:'top 50%',scrub:true}}
        );
      });

      var powerScouter=document.querySelector('.power-scouter');
      if(powerScouter){
        gsap.to(powerScouter,{
          rotateZ:-15,scale:0.8,ease:'none',
          scrollTrigger:{trigger:powerScouter,start:'top 20%',end:'bottom top',scrub:true}
        });
      }
    }

  }else{
    // Fallback sem GSAP: garante que os painéis fiquem visíveis
    document.querySelectorAll('.reveal').forEach(function(p){
      p.style.opacity=1;
      p.style.transform='scale(1)';
    });
  }
})();

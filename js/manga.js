(function(){
  var html=document.documentElement;

  // ── MODE TOGGLE (Professional vs WesleyOS) ──
  var savedMode=localStorage.getItem('mode');
  if(savedMode==='wesley'){
    html.classList.add('mode-wesley');
  }
  // Default: no class = Professional mode

  var modeToggle=document.getElementById('modeToggle');
  if(modeToggle){
    modeToggle.addEventListener('click',function(){
      html.classList.toggle('mode-wesley');
      var isWesley=html.classList.contains('mode-wesley');
      localStorage.setItem('mode',isWesley?'wesley':'professional');
      // Re-init features when switching to WesleyOS
      if(isWesley){
        if(typeof window.initTiltCards==='function') window.initTiltCards();
      }
    });
  }

  // ── THEME TOGGLE (Dark/Light) ──
  var themeToggle=document.getElementById('themeToggle');
  var savedTheme=localStorage.getItem('theme');
  if(savedTheme){
    html.setAttribute('data-theme',savedTheme);
  }else if(window.matchMedia('(prefers-color-scheme:light)').matches){
    html.setAttribute('data-theme','light');
  }else{
    html.setAttribute('data-theme','dark');
  }
  if(themeToggle){
    themeToggle.addEventListener('click',function(){
      var current=html.getAttribute('data-theme');
      var next=current==='light'?'dark':'light';
      html.setAttribute('data-theme',next);
      localStorage.setItem('theme',next);
    });
  }

  // Remove flash overlay (only in WesleyOS mode)
  if(html.classList.contains('mode-wesley')){
    var flash=document.querySelector('.impact-flash');
    if(flash) setTimeout(function(){flash.remove();},800);
  }

  // Fetch GitHub repos count
  fetch('https://api.github.com/users/WesleyS08')
    .then(function(r){return r.json();})
    .then(function(data){
      var el=document.getElementById('gh-repos');
      if(el && data.public_repos) el.textContent=data.public_repos+'+';
    })
    .catch(function(){
      var el=document.getElementById('gh-repos');
      if(el) el.textContent='40+';
    });

  // Random coffee count
  var coffeeEl=document.getElementById('coffee-count');
  if(coffeeEl) coffeeEl.textContent=Math.floor(Math.random()*900+100);

  // Load GitHub languages
  var langContainer=document.getElementById('gh-languages');
  if(langContainer){
    var sio=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          window.PortfolioAnim.fillSkillBar(e.target);
          sio.unobserve(e.target);
        }
      });
    },{threshold:0.5});

    fetch('languages.json')
      .then(function(r){return r.json();})
      .then(function(data){
        var langs=data.languages||{};
        var sorted=Object.entries(langs)
          .filter(function(e){return e[1]>0;})
          .sort(function(a,b){return b[1]-a[1];});
        sorted.forEach(function(item){
          var name=item[0], pct=item[1];
          var row=document.createElement('div');
          row.className='skill-row';
          row.innerHTML=
            '<span class="skill-name white">'+name+'</span>'+
            '<div class="skill-track"><div class="skill-fill" data-w="'+pct.toFixed(0)+'"></div></div>'+
            '<span class="skill-pct white">'+pct.toFixed(1)+'%</span>';
          langContainer.appendChild(row);
        });
        langContainer.querySelectorAll('.skill-fill').forEach(function(f){sio.observe(f);});
      })
      .catch(function(){
        langContainer.innerHTML='<div style="color:#555;font-size:13px;">Erro ao carregar linguagens</div>';
      });

    var fills=document.querySelectorAll('.skill-fill');
    fills.forEach(function(f){sio.observe(f);});
  }

  // ── PROJECT MODAL ──
  var backdrop=document.getElementById('projectModal');
  var modalTitle=document.getElementById('pmTitle');
  var modalBadge=document.getElementById('pmBadge');
  var modalDesc=document.getElementById('pmDesc');
  var modalTags=document.getElementById('pmTags');
  var modalLink=document.getElementById('pmLink');
  var modalClose=document.getElementById('pmClose');

  function openModal(card){
    modalTitle.textContent=card.dataset.title||'';
    modalDesc.textContent=card.dataset.desc||'';
    var badgeClass=card.dataset.badge||'live';
    modalBadge.className='project-modal-badge '+badgeClass;
    modalBadge.textContent=card.dataset.badgeText||'';
    var tags=(card.dataset.tags||'').split(',');
    modalTags.innerHTML='';
    tags.forEach(function(t){
      if(!t.trim()) return;
      var s=document.createElement('span');
      s.textContent=t.trim();
      if(t.trim()==='WEBBA'||t.trim()==='TJMSP') s.className='red';
      modalTags.appendChild(s);
    });
    var gh=card.dataset.github;
    if(gh){
      modalLink.href=gh;
      modalLink.style.display='inline-flex';
    }else{
      modalLink.style.display='none';
    }
    window.PortfolioAnim.openModal(backdrop,backdrop.querySelector('.project-modal'));
  }

  function closeModal(){
    window.PortfolioAnim.closeModal(backdrop,backdrop.querySelector('.project-modal'));
  }

  document.querySelectorAll('.project-card[data-title]').forEach(function(card){
    card.addEventListener('click',function(){openModal(card);});
  });
  if(modalClose) modalClose.addEventListener('click',closeModal);
  if(backdrop) backdrop.addEventListener('click',function(e){if(e.target===backdrop) closeModal();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape') closeModal();});

  // Active nav highlighting on scroll
  var navAnchors=document.querySelectorAll('.nav-links a');
  var sectionIds=['sobre','stack','projetos','experiencia','contato'];
  window.addEventListener('scroll',function(){
    var scrollY=window.scrollY+100;
    var current='';
    sectionIds.forEach(function(id){
      var el=document.getElementById(id);
      if(el && scrollY>=el.offsetTop) current=id;
    });
    navAnchors.forEach(function(a){
      a.classList.remove('active');
      if(a.getAttribute('href')==='#'+current) a.classList.add('active');
    });
  },{passive:true});

  // Contact form (mailto fallback)
  var form=document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=form.elements.name.value;
      var email=form.elements.email.value;
      var msg=form.elements.message.value;
      var subject=encodeURIComponent('Contato via Portfólio — '+name);
      var body=encodeURIComponent('De: '+name+' ('+email+')\n\n'+msg);
      window.location.href='mailto:wesleysilvadossantos002@gmail.com?subject='+subject+'&body='+body;
    });
  }

  // Mobile nav toggle
  var btn=document.getElementById('mobileBtn');
  var nav=document.getElementById('navLinks');
  if(btn&&nav){
    btn.addEventListener('click',function(){
      window.PortfolioAnim.toggleMobileNav(nav,btn);
      btn.setAttribute('aria-expanded',btn.classList.contains('open'));
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        window.PortfolioAnim.closeMobileNav(nav,btn);
      });
    });
  }

  // Init tilt cards (only in WesleyOS mode)
  if(html.classList.contains('mode-wesley')&&typeof window.initTiltCards==='function'){
    window.initTiltCards();
  }
})();

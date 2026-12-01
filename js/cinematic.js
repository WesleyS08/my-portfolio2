(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ---------- Nav solid on scroll ---------- */
  var nav = document.querySelector('nav');
  window.addEventListener('scroll', function(){
    if(window.scrollY > 60) nav.classList.add('solid');
    else nav.classList.remove('solid');
  }, { passive:true });

  /* ---------- Active section highlight (scrollspy) ---------- */
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]');
  var spySections = document.querySelectorAll('section[id]');
  if(navAnchors.length && spySections.length){
    var sectionObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          var id = entry.target.id;
          navAnchors.forEach(function(a){
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach(function(s){ sectionObserver.observe(s); });
  }

  /* ---------- Scroll progress bar ---------- */
  var progressBar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', function(){
    var h = document.documentElement;
    var pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressBar.style.width = pct + '%';
  }, { passive:true });

  /* ---------- Hero name: split + entrance ---------- */
  var nameEl = document.querySelector('.opening-name');
  if(nameEl && !reduceMotion){
    var nameLines = nameEl.innerHTML.split(/<br\s*\/?>/i);
    nameEl.setAttribute('aria-label', 'Wesley Silva');
    nameEl.innerHTML = nameLines.map(function(line){
      return '<span class="line" aria-hidden="true">' +
        line.trim().split('').map(function(c){ return '<span class="ch">' + c + '</span>'; }).join('') +
        '</span>';
    }).join('');
    if(window.gsap){
      gsap.set('.opening-name .line', { clipPath:'inset(-20% 0% 100% 0%)' });
      gsap.to('.opening-name .line', { clipPath:'inset(-20% 0% 0% 0%)', duration:.9, stagger:.1, ease:'power3.out', delay:.1 });
      gsap.fromTo('.opening-name .ch', { yPercent:115 }, { yPercent:0, duration:1.1, stagger:.03, ease:'power4.out', delay:.12 });
    }
  }

  /* ---------- Mobile menu ---------- */
  var mobileBtn = document.getElementById('mobileBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileClose = document.getElementById('mobileClose');
  function openMenu(){
    mobileMenu.style.visibility = 'visible';
    mobileMenu.style.pointerEvents = 'auto';
    mobileMenu.inert = false;
    mobileBtn.setAttribute('aria-expanded', 'true');
    if(window.gsap){
      gsap.to(mobileMenu, { opacity:1, duration:0.35, ease:'power1.out' });
      gsap.fromTo(mobileMenu.querySelectorAll('a'),
        { opacity:0, y:18 },
        { opacity:1, y:0, duration:0.4, stagger:0.06, ease:'power2.out' });
    } else { mobileMenu.style.opacity = 1; }
  }
  function closeMenu(){
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.inert = true;
    if(window.gsap){
      gsap.to(mobileMenu, { opacity:0, duration:0.25, ease:'power1.in', onComplete:function(){
        mobileMenu.style.pointerEvents = 'none';
        mobileMenu.style.visibility = 'hidden';
      }});
    } else {
      mobileMenu.style.opacity = 0;
      mobileMenu.style.pointerEvents = 'none';
      mobileMenu.style.visibility = 'hidden';
    }
  }
  if(mobileBtn){
    mobileMenu.inert = true;
    mobileBtn.addEventListener('click', openMenu);
    mobileClose.addEventListener('click', closeMenu);
    mobileMenu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  }

  /* ---------- GSAP setup ---------- */
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);

    /* Opening pin + scrub */
    if(!reduceMotion && !isMobile){
      gsap.set('.opening-scroll-hint', { opacity: 1 });
      var openingTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.opening',
          start: 'top top',
          end: '+=80%',
          scrub: 0.7,
          pin: true,
          onUpdate: function(self){
            if(window.__scene) window.__scene.update(self.progress);
          }
        }
      });
      openingTl
        // hold, then dissolve the hint early — it's noise once the user is already scrolling
        .to('.opening-scroll-hint', { opacity: 0, ease:'power1.in' }, 0.06)
        // name pushes toward camera and dissolves — dolly-zoom read against the Three.js push-in
        .to('.opening-name', { scale: 1.16, y: -90, letterSpacing: '0.02em', filter: 'blur(10px)', opacity: 0, ease:'power2.in' }, 0.2)
        .to('.opening-role', { y: -50, opacity: 0, ease:'power1.in' }, 0.32);
    } else {
      gsap.set(['.opening-name','.opening-role'], { opacity:1, y:0 });
    }

    /* Project sticky-stack depth effect */
    var panels = gsap.utils.toArray('.project-panel');
    panels.forEach(function(panel, i){
      if(i === panels.length - 1) return;
      ScrollTrigger.create({
        trigger: panels[i+1],
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: function(self){
          gsap.set(panel, {
            scale: 1 - self.progress * 0.06,
            filter: 'brightness(' + (1 - self.progress * 0.5) + ')'
          });
        }
      });
    });

    /* Project visual parallax */
    panels.forEach(function(panel){
      var img = panel.querySelector('.project-visual.has-photo img');
      var media = img || panel.querySelector('.project-schematic');
      if(!media) return;
      if(img) gsap.set(img, { scale:1.12 });
      gsap.fromTo(media, { yPercent:-6 }, {
        yPercent:6, ease:'none',
        scrollTrigger:{ trigger: panel, start:'top bottom', end:'bottom top', scrub:true }
      });
    });

    /* Project index rail */
    var rail = document.querySelector('.stack-rail');
    var projectSec = document.getElementById('projetos');
    if(rail && projectSec && !isMobile){
      var dots = rail.querySelectorAll('i');
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){ rail.classList.toggle('on', e.isIntersecting); });
      }, { threshold:0 }).observe(projectSec);
      panels.forEach(function(panel, i){
        ScrollTrigger.create({
          trigger: panel, start:'top 50%', end:'bottom 50%',
          onToggle: function(self){
            if(!self.isActive) return;
            dots.forEach(function(d, di){ d.classList.toggle('active', di === i); });
          }
        });
      });
    }
  }

  /* ---------- Generic reveal (IntersectionObserver — robust to instant anchor jumps) ---------- */
  if(window.gsap){
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          gsap.to(entry.target, { opacity:1, y:0, duration:0.9, ease:'power3.out' });
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold:0.12, rootMargin:'0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function(el){ revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){ el.style.opacity = 1; el.style.transform = 'none'; });
  }

  /* ---------- Stack section: staggered tag reveal ---------- */
  var stackSection = document.getElementById('stack');
  if(stackSection && window.gsap){
    var stackDone = false;
    var stackObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting && !stackDone){
          stackDone = true;
          gsap.to('.stack-tag', {
            opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power2.out'
          });
        }
      });
    }, { threshold:0.2 });
    stackObserver.observe(stackSection);
  } else if(stackSection){
    stackSection.querySelectorAll('.stack-tag').forEach(function(t){ t.style.opacity = 1; t.style.transform='none'; });
  }

  /* ---------- GitHub stats: repos count + languages ---------- */
  var repoEl = document.getElementById('gh-repos');
  fetch('https://api.github.com/users/WesleyS08')
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(data){
      var count = data && typeof data.public_repos === 'number' ? data.public_repos : null;
      if(count === null) return showUnavailable(repoEl);
      animateCount(repoEl, count);
    })
    .catch(function(){ showUnavailable(repoEl); });

  function showUnavailable(el){
    if(!el) return;
    el.textContent = '—';
    el.setAttribute('aria-label', 'indisponível');
  }

  function animateCount(el, target){
    if(!el) return;
    if(window.gsap){
      var obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 1.4, ease: 'power3.out', roundProps: 'val',
        onUpdate: function(){ el.textContent = obj.val; }
      });
    } else { el.textContent = target; }
  }

  var langList = document.getElementById('gh-languages');
  if(langList){
    fetch('languages.json')
      .then(function(r){ return r.json(); })
      .then(function(data){
        var langs = Object.entries(data.languages || {})
          .filter(function(l){ return l[1] > 0; })
          .sort(function(a,b){ return b[1]-a[1]; })
          .slice(0, 8);
        langs.forEach(function(l){
          var row = document.createElement('div');
          row.className = 'lang-row';
          row.innerHTML =
            '<div class="lang-row-top"><b>'+l[0]+'</b><span>'+l[1].toFixed(1)+'%</span></div>' +
            '<div class="lang-bar-track"><div class="lang-bar-fill" data-pct="'+l[1]+'"></div></div>';
          langList.appendChild(row);
        });
        var langObserver = new IntersectionObserver(function(entries){
          entries.forEach(function(entry){
            if(entry.isIntersecting){
              langList.querySelectorAll('.lang-bar-fill').forEach(function(bar){
                bar.style.width = bar.dataset.pct + '%';
              });
              langObserver.disconnect();
            }
          });
        }, { threshold:0.2 });
        langObserver.observe(langList);
      })
      .catch(function(){ langList.innerHTML = '<div class="lang-row"><span class="lang-note">Dados indisponíveis no momento.</span></div>'; });
  }

  /* ---------- Kinetic marquee ---------- */
  var mq = document.querySelector('.marquee-track');
  if(mq && window.gsap && !reduceMotion){
    var mqHalf = mq.scrollWidth / 2;
    var mqX = 0, mqVel = 0, lastY = window.scrollY, mqOn = false;
    var setMqX = gsap.quickSetter(mq, 'x', 'px');
    window.addEventListener('load', function(){ mqHalf = mq.scrollWidth / 2; });
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){ mqHalf = mq.scrollWidth / 2; });
    }
    new IntersectionObserver(function(entries){
      entries.forEach(function(e){ mqOn = e.isIntersecting; });
    }, { threshold:0 }).observe(mq);
    window.addEventListener('scroll', function(){
      var y = window.scrollY;
      mqVel = (y - lastY) * 0.4;
      lastY = y;
    }, { passive:true });
    gsap.ticker.add(function(){
      if(!mqOn) return;
      mqX -= 0.5 + mqVel;
      mqVel *= 0.9;
      if(mqX <= -mqHalf) mqX += mqHalf;
      if(mqX > 0) mqX -= mqHalf;
      setMqX(mqX);
    });
  }
})();

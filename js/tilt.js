(function(){
  function initTiltCards(){
    // Only work in WesleyOS mode
    if(!document.documentElement.classList.contains('mode-wesley')) return;
    var cards=document.querySelectorAll('.project-card');
    var MAX_TILT=10;
    var isMobile=window.matchMedia('(max-width:768px)').matches;
    if(isMobile) return;

    cards.forEach(function(card){
      // Remove existing listeners to prevent duplicates
      card.removeEventListener('mousemove',card._tiltMove);
      card.removeEventListener('mouseleave',card._tiltLeave);

      card._tiltMove=function(e){
        var rect=card.getBoundingClientRect();
        var x=e.clientX-rect.left;
        var y=e.clientY-rect.top;
        var centerX=rect.width/2;
        var centerY=rect.height/2;
        var rotateX=((y-centerY)/centerY)*-MAX_TILT;
        var rotateY=((x-centerX)/centerX)*MAX_TILT;
        requestAnimationFrame(function(){
          card.style.transform='perspective(800px) rotateX('+rotateX+'deg) rotateY('+rotateY+'deg) translateZ(10px)';
        });
      };
      card._tiltLeave=function(){
        card.style.transform='perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
      };

      card.addEventListener('mousemove',card._tiltMove);
      card.addEventListener('mouseleave',card._tiltLeave);
    });
  }
  window.initTiltCards=initTiltCards;
})();

// Site-wide effects: scroll reveal, nav scrollspy, typing headline,
// particle background, and cursor-spotlight cards.
(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ----------------------------------------------------------
     Scroll reveal
     ---------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealElements.forEach(el => observer.observe(el));
  }

  /* ----------------------------------------------------------
     Scrollspy: highlight the nav tab for the section in view
     ---------------------------------------------------------- */
  const navAnchors = Array.from(
    document.querySelectorAll('.nav-links a[href^="#"], .page-dots a[href^="#"]')
  );
  const spySections = [...new Set(navAnchors.map(a => a.getAttribute('href').slice(1)))]
    .map(id => document.getElementById(id))
    .filter(Boolean)
    .sort((a, b) => a.offsetTop - b.offsetTop);

  if (navAnchors.length && spySections.length) {
    const setActive = () => {
      // The current section is the last one whose top has scrolled past
      // the fixed nav (with a little breathing room).
      const cutoff = window.scrollY + 120;
      let current = spySections[0];
      for (const section of spySections) {
        if (section.offsetTop <= cutoff) current = section;
      }
      // If we're at the very bottom, light up the last tab (short final
      // sections may never reach the cutoff line otherwise).
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
        current = spySections[spySections.length - 1];
      }
      navAnchors.forEach(a =>
        a.classList.toggle('active', a.getAttribute('href') === '#' + current.id)
      );

      // Once the user has moved on from the experience page, fold any
      // expanded job cards back up (full-page mode only)
      if (window.innerWidth > 720 && current.id !== 'experience') {
        document.querySelectorAll('details.job[open]').forEach(card => {
          card.open = false;
        });
      }
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          setActive();
          ticking = false;
        });
      }
    });
    setActive();
  }

  /* ----------------------------------------------------------
     Expandable job cards: external links in the summary should
     navigate without toggling the card
     ---------------------------------------------------------- */
  document.querySelectorAll('details.job summary a').forEach(link => {
    link.addEventListener('click', e => e.stopPropagation());
  });

  // Mark the experience page while any card is expanded; CSS adds
  // bottom runway so the snap doesn't jump right at the last line
  const experienceSection = document.getElementById('experience');
  if (experienceSection) {
    document.querySelectorAll('details.job').forEach(card => {
      card.addEventListener('toggle', () => {
        experienceSection.classList.toggle(
          'has-open',
          !!document.querySelector('details.job[open]')
        );
      });
    });
  }


  /* ----------------------------------------------------------
     Typing headline
     ---------------------------------------------------------- */
  const typed = document.getElementById('typed');
  if (typed && !reducedMotion) {
    const roles = [
      'Software Engineer',
      'Full-Stack Developer',
      'Problem Solver',
      'Lifelong Learner'
    ];
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    const tick = () => {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      typed.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 90;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 2400; // pause with the full word shown
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 350;
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2400);
  }

  /* ----------------------------------------------------------
     Particle constellation background
     ---------------------------------------------------------- */
  const canvas = document.getElementById('particles');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    const mouse = { x: null, y: null };
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(130, Math.floor((canvas.width * canvas.height) / 13000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.8 + 0.8
      }));
    };
    resize();
    window.addEventListener('resize', resize);

    if (finePointer) {
      window.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      });
      window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
      });
    }

    const LINK_DIST = 130;
    const MOUSE_DIST = 170;

    const step = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Gentle drift away from the mouse so the field reacts to movement
        if (mouse.x !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < MOUSE_DIST && dist > 0.01) {
            const force = (MOUSE_DIST - dist) / MOUSE_DIST;
            p.x += (dx / dist) * force * 0.7;
            p.y += (dy / dist) * force * 0.7;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(98, 253, 226, 0.65)';
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DIST) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(129, 140, 248, ' + 0.3 * (1 - dist / LINK_DIST) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(step);
    };
    step();
  }

  /* ----------------------------------------------------------
     Cursor spotlight on cards: a glow inside the card tracks the
     mouse. Injected into the summary for <details> cards, since
     their non-summary children are hidden while collapsed.
     ---------------------------------------------------------- */
  if (finePointer) {
    document.querySelectorAll('.card').forEach(card => {
      const host = card.matches('details') ? card.querySelector('summary') : card;
      if (!host) return;
      const glow = document.createElement('span');
      glow.className = 'spotlight';
      host.appendChild(glow);

      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - rect.left + 'px');
        card.style.setProperty('--my', e.clientY - rect.top + 'px');
      });
    });
  }
})();

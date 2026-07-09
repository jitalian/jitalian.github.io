// Custom cursor: a solid dot that tracks the mouse exactly, plus a
// teal ring that trails behind it with a slight lag.
const cursor = document.querySelector('.cursor');
const ring = document.querySelector('.cursor-ring');
const zoomElements = document.querySelectorAll('.cursor-zoom');
const isTouch = 'ontouchstart' in window || !window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (isTouch) {
  cursor.style.display = 'none';
  ring.style.display = 'none';
} else {
  cursor.style.display = 'none';
  ring.style.display = 'none';

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;

  document.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.style.display = 'flex';
    ring.style.display = 'block';
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  // The ring eases toward the mouse each frame instead of snapping to it.
  (function followMouse() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(followMouse);
  })();

  zoomElements.forEach(element => {
    element.addEventListener('mouseover', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(10)';
      ring.classList.add('grow');
    });

    element.addEventListener('mouseout', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      ring.classList.remove('grow');
    });
  });

  const imageLinks = document.querySelectorAll('.image-link');
  const cursorText = document.querySelector('.image-text');

  imageLinks.forEach(image => {
    image.addEventListener('mouseover', () => {
      cursor.style.mixBlendMode = 'normal';
      cursor.style.backgroundColor = '#62fde2';
      if (cursorText) cursorText.innerText = 'Click to Play!';
      cursor.style.opacity = '90%';
    });

    image.addEventListener('mouseout', () => {
      cursor.style.mixBlendMode = 'difference';
      cursor.style.backgroundColor = 'white';
      cursor.style.opacity = '100%';
      if (cursorText) cursorText.innerText = '';
    });
  });

  window.addEventListener('mouseout', () => {
    cursor.style.display = 'none';
    ring.style.display = 'none';
  });

  window.addEventListener('mouseover', event => {
    cursor.style.display = 'flex';
    ring.style.display = 'block';
    cursor.style.left = event.clientX + 'px';
    cursor.style.top = event.clientY + 'px';
  });
}

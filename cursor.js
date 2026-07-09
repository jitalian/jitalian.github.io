// Custom cursor: a solid dot that tracks the mouse and zooms over
// elements marked .cursor-zoom.
const cursor = document.querySelector('.cursor');
const zoomElements = document.querySelectorAll('.cursor-zoom');
const isTouch = 'ontouchstart' in window || !window.matchMedia('(hover: hover) and (pointer: fine)').matches;

cursor.style.display = 'none';

if (!isTouch) {
  // Over form fields the native text cursor shows instead of the dot
  let overFormField = false;

  document.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('mouseover', () => {
      overFormField = true;
      cursor.style.display = 'none';
    });
    field.addEventListener('mouseout', () => {
      overFormField = false;
    });
  });

  document.addEventListener('mousemove', event => {
    cursor.style.display = overFormField ? 'none' : 'flex';
    cursor.style.left = event.clientX + 'px';
    cursor.style.top = event.clientY + 'px';
  });

  zoomElements.forEach(element => {
    element.addEventListener('mouseover', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(10)';
    });

    element.addEventListener('mouseout', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    });
  });

  // Near the page-dot navigator (its padding forms an invisible buffer
  // zone) the cursor shrinks to a pin and drops the blend effect so it
  // reads like a normal pointer over the dots
  const dotsNav = document.querySelector('.page-dots');
  if (dotsNav) {
    dotsNav.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(0.35)';
      cursor.style.mixBlendMode = 'normal';
    });

    dotsNav.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.mixBlendMode = 'difference';
    });
  }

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
  });

  window.addEventListener('mouseover', event => {
    cursor.style.display = overFormField ? 'none' : 'flex';
    cursor.style.left = event.clientX + 'px';
    cursor.style.top = event.clientY + 'px';
  });
}

function enableOrbitInteraction(artwork) {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const orbitElements = artwork.querySelectorAll('.logo-orbit');
  const fullTurn = 2 * Math.PI;
  let orbits = [];
  let pointer = null;
  let touchId = null;
  let frameId = null;
  let previousTime = null;

  function animate(time) {
    const elapsed = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;
    if (pointer?.expiresAt !== undefined && time >= pointer.expiresAt) pointer = null;

    const distance = pointer?.distance ?? 1;
    const closeness = (1 - distance) ** 2;
    const centerBoost = closeness ** 2;
    const orbitSpeed = 1 + 8 * closeness + 12 * centerBoost;
    const spinSpeed = 1 + 3 * closeness + 3 * centerBoost;
    // Near the center there is no useful direction to follow, so the bolts circle freely.
    const attraction = pointer ? Math.max(0, Math.min(1, (distance - 0.42) / 0.24)) : 0;
    const easing = 1 - Math.exp(-7 * elapsed);

    for (const orbit of orbits) {
      const difference = (pointer?.angle ?? orbit.angle) - orbit.angle;
      const shortestTurn = Math.atan2(Math.sin(difference), Math.cos(difference));
      const chaseVelocity = shortestTurn * (3 + 2 * closeness);
      const cruiseVelocity = orbit.baseVelocity * orbitSpeed;
      const targetVelocity = cruiseVelocity * (1 - attraction) + chaseVelocity * attraction;
      orbit.velocity += (targetVelocity - orbit.velocity) * easing;
      orbit.angle = (orbit.angle + orbit.velocity * elapsed) % fullTurn;
      orbit.boltAngle = (orbit.boltAngle + orbit.boltVelocity * spinSpeed * elapsed) % fullTurn;
      orbit.element.style.setProperty('--orbit-angle', `${orbit.angle}rad`);
      orbit.element.style.setProperty('--bolt-angle', `${orbit.boltAngle}rad`);
    }

    frameId = requestAnimationFrame(animate);
  }

  function syncMotion() {
    if (motion.matches) {
      if (frameId !== null) return;

      orbits = Array.from(orbitElements, element => {
        const style = getComputedStyle(element);
        const direction = style.getPropertyValue('--orbit-direction').trim() === 'reverse' ? -1 : 1;
        const baseVelocity = direction * fullTurn / parseFloat(style.getPropertyValue('--orbit-period'));
        return {
          element, baseVelocity, velocity: baseVelocity,
          angle: parseFloat(style.getPropertyValue('--orbit-start')) * Math.PI / 180,
          boltAngle: 0,
          boltVelocity: direction * fullTurn / parseFloat(style.getPropertyValue('--bolt-period')),
        };
      });
      artwork.dataset.interactive = '';
      previousTime = null;
      frameId = requestAnimationFrame(animate);
    } else if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
      clearPointer();
      delete artwork.dataset.interactive;
      for (const element of orbitElements) {
        element.style.removeProperty('--orbit-angle');
        element.style.removeProperty('--bolt-angle');
      }
    }
  }

  function clearPointer() {
    pointer = null;
    touchId = null;
  }

  function updatePointer(event) {
    const bounds = artwork.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    pointer = {
      angle: Math.atan2(x, -y),
      distance: Math.min(1, Math.hypot(x, y) / (bounds.width / 2)),
    };
  }

  artwork.addEventListener('pointerdown', event => {
    if (!motion.matches || event.pointerType !== 'touch' || !event.isPrimary) return;

    touchId = event.pointerId;
    updatePointer(event);
  });
  artwork.addEventListener('pointermove', event => {
    const followsTouch = event.pointerType === 'touch' && event.pointerId === touchId;
    const followsHover = event.pointerType !== 'touch' && touchId === null;
    if (motion.matches && (followsTouch || followsHover)) updatePointer(event);
  });
  artwork.addEventListener('pointerup', event => {
    if (event.pointerId !== touchId) return;

    touchId = null;
    // Keep the tap active long enough to show the reaction after the finger lifts.
    pointer.expiresAt = performance.now() + 1250;
  });
  artwork.addEventListener('pointercancel', event => {
    if (event.pointerId === touchId) clearPointer();
  });
  artwork.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch' && touchId === null) clearPointer();
  });
  window.addEventListener('blur', clearPointer);
  motion.addEventListener('change', syncMotion);
  syncMotion();
}

enableOrbitInteraction(document.querySelector('.logo-artwork'));

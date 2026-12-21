/* A display preference for the current lesson, independent of its renderer. */
(() => {
  'use strict';

  const content = document.getElementById('content');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'classroom-view-control';
  button.hidden = true;
  button.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>
    </svg><span>수업 집중 보기</span>`;
  document.body.append(button);

  let lessonId = '';
  let entrance = null;
  let fontRequested = false;

  function currentPanel() {
    return content.querySelector(':scope > .learning-v2 [role="tabpanel"]');
  }

  function setClassroom(enabled) {
    document.body.toggleAttribute('data-classroom-view', enabled);
    currentPanel()?.shadowRoot?.host.toggleAttribute("data-focus", enabled);
    button.lastElementChild.textContent = enabled ? '집중 보기 종료' : '수업 집중 보기';
  }

  function sync() {
    const panel = currentPanel();
    const nextId = panel?.id ?? '';
    if (nextId !== lessonId) {
      lessonId = nextId;
      entrance = null;
      setClassroom(false);
    }
    const slot = panel?.closest('.learning-v2')?.querySelector('[data-classroom-slot]');
    const destination = slot || document.body;
    if (button.parentElement !== destination) destination.append(button);
    button.hidden = !panel;
    if (panel) {
      button.setAttribute('aria-controls', panel.id);
      if (!fontRequested && document.fonts) {
        fontRequested = true;
        document.fonts.load('500 20px "GALPI Classroom"', '갈피').catch(() => {});
      }
    } else {
      button.removeAttribute('aria-controls');
    }
  }

  function readingPosition(panel) {
    const readingLine = Math.min(100, window.innerHeight / 4);
    const candidates = (panel.shadowRoot || panel).querySelectorAll('h2, h3, figure, [data-board-anchor], .ep-question-top');
    let anchor = panel;
    let offset = panel.getBoundingClientRect().top;
    for (const candidate of candidates) {
      if (!candidate.getClientRects().length) continue;
      const {top} = candidate.getBoundingClientRect();
      if (top <= readingLine && top >= offset) {
        anchor = candidate;
        offset = top;
      }
    }
    return {anchor, offset};
  }

  function restorePosition({anchor, offset}) {
    window.scrollTo({top: window.scrollY + anchor.getBoundingClientRect().top - offset, behavior: 'instant'});
  }

  button.addEventListener('click', () => {
    const panel = currentPanel();
    if (!panel) return;

    const position = readingPosition(panel);
    if (document.body.hasAttribute('data-classroom-view')) {
      const stayedInPlace = entrance?.panel === panel && entrance.anchor.isConnected &&
        Math.abs(window.scrollY - entrance.classroomScroll) < 2;
      setClassroom(false);
      if (stayedInPlace) window.scrollTo({top: entrance.scroll, behavior: 'instant'});
      else restorePosition(position);
      entrance = null;
    } else {
      entrance = {panel, anchor: position.anchor, scroll: window.scrollY};
      setClassroom(true);
      if (position.offset > 100) {
        if (button.closest('[data-classroom-slot]')) window.scrollTo({top: 0, behavior: 'instant'});
        else restorePosition({anchor: panel, offset: 16});
      } else restorePosition(position);
      entrance.classroomScroll = window.scrollY;
    }
    content.dispatchEvent(new Event('galpi:layoutchange'));
  });

  // The existing app replaces its panel on navigation and after some answers.
  // Keep the mode within the same lesson while leaving all learning state there.
  new MutationObserver(sync).observe(content, {childList: true, subtree: true});
  sync();
})();

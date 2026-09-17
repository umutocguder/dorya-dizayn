/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

class MockElement {
  constructor(id = '') {
    this.id = id;
    this.classes = new Set();
    this.classList = {
      add: (c) => this.classes.add(c),
      remove: (c) => this.classes.delete(c),
      contains: (c) => this.classes.has(c)
    };
    this.attributes = {};
    this.listeners = {};
  }

  setAttribute(name, val) {
    this.attributes[name] = String(val);
  }

  getAttribute(name) {
    return this.attributes[name] || null;
  }

  addEventListener(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }

  dispatchEvent(event) {
    const handlers = this.listeners[event.type] || [];
    for (const handler of handlers) {
      handler(event);
    }
  }

  querySelectorAll() {
    return [];
  }
}

function createNavigationController(menuBtn, drawer, closeBtn, docBody) {
  function toggleMenu(isOpen) {
    if (isOpen) {
      menuBtn.classList.add('active');
      menuBtn.setAttribute('aria-expanded', 'true');
      drawer.classList.add('active');
      drawer.setAttribute('aria-hidden', 'false');
      docBody.style.overflow = 'hidden';
    } else {
      menuBtn.classList.remove('active');
      menuBtn.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('active');
      drawer.setAttribute('aria-hidden', 'true');
      docBody.style.overflow = '';
    }
  }

  menuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const isCurrentlyActive = drawer.classList.contains('active');
    toggleMenu(!isCurrentlyActive);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleMenu(false);
    });
  }

  return { toggleMenu };
}

test('Mobile navigation toggles drawer and updates accessibility attributes', () => {
  const menuBtn = new MockElement('mobileMenuBtn');
  const drawer = new MockElement('mobileNavDrawer');
  const closeBtn = new MockElement('mobileDrawerClose');
  const docBody = { style: { overflow: '' } };

  createNavigationController(menuBtn, drawer, closeBtn, docBody);

  assert.equal(drawer.classList.contains('active'), false);
  assert.equal(menuBtn.getAttribute('aria-expanded'), null);

  menuBtn.dispatchEvent({ type: 'click', preventDefault: () => {} });

  assert.equal(drawer.classList.contains('active'), true);
  assert.equal(menuBtn.classList.contains('active'), true);
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(drawer.getAttribute('aria-hidden'), 'false');
  assert.equal(docBody.style.overflow, 'hidden');

  menuBtn.dispatchEvent({ type: 'click', preventDefault: () => {} });

  assert.equal(drawer.classList.contains('active'), false);
  assert.equal(menuBtn.classList.contains('active'), false);
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(drawer.getAttribute('aria-hidden'), 'true');
  assert.equal(docBody.style.overflow, '');
});

test('Mobile drawer close button shuts active drawer and restores body scroll', () => {
  const menuBtn = new MockElement('mobileMenuBtn');
  const drawer = new MockElement('mobileNavDrawer');
  const closeBtn = new MockElement('mobileDrawerClose');
  const docBody = { style: { overflow: '' } };

  createNavigationController(menuBtn, drawer, closeBtn, docBody);

  menuBtn.dispatchEvent({ type: 'click', preventDefault: () => {} });
  assert.equal(drawer.classList.contains('active'), true);

  closeBtn.dispatchEvent({ type: 'click', preventDefault: () => {} });
  assert.equal(drawer.classList.contains('active'), false);
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(docBody.style.overflow, '');
});

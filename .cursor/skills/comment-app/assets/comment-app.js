/*!
 * Design Comments — a tiny, embeddable, Figma-style commenting layer for any web UI.
 *
 * - Drop a pin anywhere on the screen, start a thread, reply, resolve.
 * - Every thread captures route + git version context automatically.
 * - Works with zero setup via localStorage; configured Supabase values enable
 *   shared mode only after a successful connectivity check.
 *
 * Usage (script tag):
 *   <script src="comment-app.js"
 *           data-project-key="myapp"
 *           data-supabase-url="https://xxx.supabase.co"
 *           data-supabase-anon-key="eyJ..."
 *           data-git-sha="%GIT_SHA%"
 *           data-branch="%BRANCH%"></script>
 *
 * Usage (programmatic):
 *   window.CommentApp.init({ projectKey: 'myapp', supabaseUrl, supabaseAnonKey, gitSha })
 */
(function () {
  'use strict';

  if (window.__designCommentsLoaded) return;
  window.__designCommentsLoaded = true;

  var CURRENT_SCRIPT = document.currentScript;
  var Z = 2147483600;
  var LIMITS = {
    projectKey: 120,
    name: 80,
    comment: 5000,
    route: 2048,
    viewPart: 4096,
    importBytes: 2 * 1024 * 1024,
    importThreads: 2000,
    importComments: 10000
  };

  // --------------------------------------------------------------------------
  // Small utilities
  // --------------------------------------------------------------------------
  function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function pick() {
    for (var i = 0; i < arguments.length; i++) {
      var v = arguments[i];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return undefined;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function byCreated(a, b) { return new Date(a.created_at) - new Date(b.created_at); }
  function initials(name) {
    var p = String(name || '?').trim().split(/\s+/).slice(0, 2);
    return p.map(function (w) { return w[0] ? w[0].toUpperCase() : ''; }).join('') || '?';
  }
  function colorFor(name) {
    var h = 0, s = String(name || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return 'hsl(' + h + ' 62% 48%)';
  }
  function timeAgo(iso) {
    var d = (Date.now() - new Date(iso).getTime()) / 1000;
    if (d < 60) return 'just now';
    if (d < 3600) return Math.floor(d / 60) + 'm ago';
    if (d < 86400) return Math.floor(d / 3600) + 'h ago';
    if (d < 604800) return Math.floor(d / 86400) + 'd ago';
    return new Date(iso).toLocaleDateString();
  }
  function shortSha(s) { return s ? String(s).slice(0, 7) : ''; }
  function boundedText(value, max) {
    return String(value == null ? '' : value).trim().slice(0, max);
  }
  function normalizedName(value) { return boundedText(value, LIMITS.name); }
  function normalizedComment(value) { return boundedText(value, LIMITS.comment); }
  function isPlainObject(value) {
    if (!value || Object.prototype.toString.call(value) !== '[object Object]') return false;
    var prototype = Object.getPrototypeOf(value);
    return prototype === null || Object.getPrototypeOf(prototype) === null;
  }
  function strictText(value, max, allowEmpty) {
    if (typeof value !== 'string' || value.length > max) return null;
    var text = value.trim();
    if (text || allowEmpty) return text;
    return null;
  }
  function optionalText(value, max) {
    if (value == null || value === '') return '';
    return strictText(value, max, true);
  }
  function validUuid(value) {
    return typeof value === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }
  function normalizedTimestamp(value) {
    if (typeof value !== 'string' || value.length > 64) return null;
    var timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
  }
  function navigationOrigin() {
    return location.origin && location.origin !== 'null'
      ? location.origin
      : 'https://comment-app.invalid';
  }
  function normalizedPath(value) {
    if (typeof value !== 'string') return null;
    var raw = value.trim();
    if (!raw || raw.length > LIMITS.route || raw.charAt(0) !== '/' ||
        raw.slice(0, 2) === '//' ||
        raw.indexOf('\\') !== -1 || /[\u0000-\u001f\u007f]/.test(raw)) return null;
    try {
      var origin = navigationOrigin();
      var parsed = new URL(raw, origin);
      if (parsed.origin !== origin || parsed.search || parsed.hash) return null;
      return parsed.pathname || '/';
    } catch (e) { return null; }
  }
  function normalizedSearch(value) {
    if (value == null || value === '') return '';
    if (typeof value !== 'string' || value.length > LIMITS.viewPart ||
        value.charAt(0) !== '?' ||
        value.indexOf('#') !== -1 || /[\u0000-\u001f\u007f]/.test(value)) return null;
    try {
      return new URL('/' + value, navigationOrigin()).search;
    } catch (e) { return null; }
  }
  function normalizedRouteHash(value) {
    if (value == null || value === '') return '';
    if (typeof value !== 'string' || value.length > LIMITS.viewPart ||
        !/^#!?\//.test(value) ||
        value.indexOf('#', 1) !== -1 || /[\u0000-\u001f\u007f]/.test(value) ||
        /(?:^|&)dc-thread=/.test(value.replace(/^#/, ''))) return null;
    try {
      return new URL('/' + value, navigationOrigin()).hash;
    } catch (e) { return null; }
  }
  function normalizedAnchorAttrs(value) {
    if (value == null) return {};
    if (!isPlainObject(value)) return null;
    var attrs = {};
    var allowed = ['id'].concat(STABLE_ATTRS || []);
    for (var i = 0; i < allowed.length; i++) {
      var attr = allowed[i];
      if (value[attr] == null) continue;
      var attrValue = optionalText(value[attr], 500);
      if (attrValue === null) return null;
      if (attrValue) attrs[attr] = attrValue;
    }
    return attrs;
  }
  function normalizedAnchorDescriptor(value) {
    if (value == null) return null;
    if (!isPlainObject(value)) return null;
    var tag = optionalText(value.tag, 80);
    var text = typeof value.text === 'string' ? value.text.trim().slice(0, 240) : '';
    var attrs = normalizedAnchorAttrs(value.attrs);
    if (tag === null || attrs === null || (tag && !/^[a-z][a-z0-9-]*$/i.test(tag))) return null;
    return { tag: tag ? tag.toLowerCase() : '', attrs: attrs, text: text };
  }
  function normalizedScrollContext(value) {
    if (value == null) return null;
    if (!isPlainObject(value) ||
        !Number.isFinite(value.contentX) || !Number.isFinite(value.contentY)) return null;
    var selector = optionalText(value.selector, 1000);
    var stableSelector = optionalText(value.stableSelector, 1000);
    var tag = optionalText(value.tag, 80);
    var attrs = normalizedAnchorAttrs(value.attrs);
    if (selector === null || stableSelector === null || tag === null || attrs === null ||
        (tag && !/^[a-z][a-z0-9-]*$/i.test(tag))) return null;
    var context = {
      contentX: clamp(value.contentX, -100000000, 100000000),
      contentY: clamp(value.contentY, -100000000, 100000000)
    };
    if (selector) context.selector = selector;
    if (stableSelector) context.stableSelector = stableSelector;
    if (tag) context.tag = tag.toLowerCase();
    if (Object.keys(attrs).length) context.attrs = attrs;
    if (typeof value.inShadow === 'boolean') context.inShadow = value.inShadow;
    return context;
  }
  function normalizedAnchor(value) {
    if (!isPlainObject(value)) return null;
    var anchor = {};
    var selector = optionalText(value.selector, 1000);
    var stableSelector = optionalText(value.stableSelector, 1000);
    var tag = optionalText(value.tag, 80);
    var elementText = typeof value.elementText === 'string'
      ? value.elementText.trim().slice(0, 180)
      : '';
    if (selector === null || stableSelector === null || tag === null) return null;
    if (tag && !/^[a-z][a-z0-9-]*$/i.test(tag)) return null;
    if (Number.isFinite(value.version)) anchor.version = Math.max(1, Math.floor(value.version));
    if (selector) anchor.selector = selector;
    if (stableSelector) anchor.stableSelector = stableSelector;
    if (tag) anchor.tag = tag.toLowerCase();
    if (elementText) anchor.elementText = elementText;

    if (value.attrs != null) {
      anchor.attrs = normalizedAnchorAttrs(value.attrs);
      if (anchor.attrs === null) return null;
    }

    ['relX', 'relY', 'pageRelX', 'pageRelY', 'viewportRelX', 'viewportRelY'].forEach(function (key) {
      if (typeof value[key] === 'number' && Number.isFinite(value[key])) {
        anchor[key] = clamp(value[key], 0, 1);
      }
    });
    ['pageX', 'pageY'].forEach(function (key) {
      if (typeof value[key] === 'number' && Number.isFinite(value[key])) {
        anchor[key] = Math.max(0, value[key]);
      }
    });
    ['repeatedText', 'needsContext', 'inShadow', 'fixed', 'surface'].forEach(function (key) {
      if (typeof value[key] === 'boolean') anchor[key] = value[key];
    });
    if (value.context != null) {
      anchor.context = normalizedAnchorDescriptor(value.context);
      if (anchor.context === null) return null;
    }
    if (value.scrollContext != null) {
      anchor.scrollContext = normalizedScrollContext(value.scrollContext);
      if (anchor.scrollContext === null) return null;
    }

    if (value.view != null) {
      if (!isPlainObject(value.view)) return null;
      var search = normalizedSearch(value.view.s);
      var hash = normalizedRouteHash(value.view.h);
      var key = optionalText(value.view.key, 240);
      var sig = optionalText(value.view.sig, 240);
      if (search === null || hash === null || key === null || sig === null) return null;
      var view = { s: search, h: hash, key: key, sig: sig };
      if (value.view.heads != null) {
        if (!Array.isArray(value.view.heads) || value.view.heads.length > 20) return null;
        view.heads = [];
        for (var j = 0; j < value.view.heads.length; j++) {
          var heading = strictText(value.view.heads[j], 120, false);
          if (heading === null) return null;
          view.heads.push(heading.toLowerCase());
        }
      }
      anchor.view = view;
    }
    return anchor;
  }
  function normalizedViewport(value) {
    if (value == null) return null;
    if (!isPlainObject(value) || !Number.isFinite(value.w) || !Number.isFinite(value.h)) {
      return null;
    }
    return { w: Math.max(0, value.w), h: Math.max(0, value.h) };
  }
  function normalizeThreadRecord(row, projectKey) {
    if (!isPlainObject(row) || !validUuid(row.id) || row.project_key !== projectKey) return null;
    var route = normalizedPath(row.route);
    var createdBy = strictText(row.created_by, LIMITS.name, false);
    var createdAt = normalizedTimestamp(row.created_at);
    var gitSha = optionalText(row.git_sha, 200);
    var branch = optionalText(row.branch, 500);
    var deployUrl = optionalText(row.deploy_url, 2048);
    var anchor = row.anchor == null ? null : normalizedAnchor(row.anchor);
    var viewport = normalizedViewport(row.viewport);
    if (route === null || createdBy === null || createdAt === null ||
        gitSha === null || branch === null || deployUrl === null ||
        (row.anchor != null && anchor === null) ||
        (row.viewport != null && viewport === null) ||
        typeof row.resolved !== 'boolean') return null;
    return {
      id: row.id,
      project_key: projectKey,
      route: route,
      anchor: anchor,
      resolved: row.resolved,
      git_sha: gitSha || null,
      branch: branch || null,
      deploy_url: deployUrl || null,
      viewport: viewport,
      created_by: createdBy,
      created_at: createdAt
    };
  }
  function normalizeCommentRecord(row, projectKey) {
    if (!isPlainObject(row) || !validUuid(row.id) || !validUuid(row.thread_id) ||
        row.project_key !== projectKey) return null;
    var body = strictText(row.body, LIMITS.comment, false);
    var createdBy = strictText(row.created_by, LIMITS.name, false);
    var createdAt = normalizedTimestamp(row.created_at);
    if (body === null || createdBy === null || createdAt === null) return null;
    return {
      id: row.id,
      thread_id: row.thread_id,
      project_key: projectKey,
      body: body,
      created_by: createdBy,
      created_at: createdAt
    };
  }
  function normalizeStoredData(data, projectKey) {
    var sourceThreads = data && Array.isArray(data.threads) ? data.threads : [];
    var sourceComments = data && Array.isArray(data.comments) ? data.comments : [];
    var threads = [], comments = [], threadIds = Object.create(null);
    var rejectedThreads = 0, rejectedComments = 0;
    sourceThreads.forEach(function (row) {
      var thread = normalizeThreadRecord(row, projectKey);
      if (!thread || threadIds[thread.id]) { rejectedThreads++; return; }
      threadIds[thread.id] = true;
      threads.push(thread);
    });
    var commentIds = Object.create(null);
    sourceComments.forEach(function (row) {
      var comment = normalizeCommentRecord(row, projectKey);
      if (!comment || !threadIds[comment.thread_id] || commentIds[comment.id]) {
        rejectedComments++;
        return;
      }
      commentIds[comment.id] = true;
      comments.push(comment);
    });
    return {
      threads: threads,
      comments: comments,
      rejectedThreads: rejectedThreads,
      rejectedComments: rejectedComments
    };
  }
  function prepareImport(data, projectKey) {
    if (!isPlainObject(data) || !Array.isArray(data.threads) || !Array.isArray(data.comments)) {
      return { error: 'Import JSON must contain threads and comments arrays.' };
    }
    if (data.threads.length > LIMITS.importThreads || data.comments.length > LIMITS.importComments) {
      return { error: 'Import has too many threads or comments.' };
    }
    if (data.project_key != null &&
        strictText(data.project_key, LIMITS.projectKey, false) === null) {
      return { error: 'Import contains an invalid project key.' };
    }

    var sourceThreadIds = Object.create(null);
    var sourceCommentIds = Object.create(null);
    var idMap = Object.create(null);
    var usedIds = Object.create(null);
    var threads = [], comments = [];
    function freshId() {
      var id;
      do { id = uuid(); } while (usedIds[id]);
      usedIds[id] = true;
      return id;
    }
    function validSourceProject(row) {
      if (row.project_key == null) return true;
      return strictText(row.project_key, LIMITS.projectKey, false) !== null;
    }

    for (var i = 0; i < data.threads.length; i++) {
      var sourceThread = data.threads[i];
      if (!isPlainObject(sourceThread) || !validUuid(sourceThread.id) ||
          sourceThreadIds[sourceThread.id] || !validSourceProject(sourceThread)) {
        return { error: 'Import contains an invalid or duplicate thread ID.' };
      }
      sourceThreadIds[sourceThread.id] = true;
      var importedThread = normalizeThreadRecord(
        Object.assign({}, sourceThread, { project_key: projectKey }),
        projectKey
      );
      if (!importedThread) return { error: 'Import contains an invalid thread record.' };
      var newThreadId = freshId();
      idMap[sourceThread.id] = newThreadId;
      importedThread.id = newThreadId;
      threads.push(importedThread);
    }

    for (var j = 0; j < data.comments.length; j++) {
      var sourceComment = data.comments[j];
      if (!isPlainObject(sourceComment) || !validUuid(sourceComment.id) ||
          sourceCommentIds[sourceComment.id] || !validSourceProject(sourceComment) ||
          !validUuid(sourceComment.thread_id) || !idMap[sourceComment.thread_id]) {
        return { error: 'Import contains an invalid, duplicate, or orphaned comment.' };
      }
      sourceCommentIds[sourceComment.id] = true;
      var importedComment = normalizeCommentRecord(
        Object.assign({}, sourceComment, {
          project_key: projectKey,
          thread_id: idMap[sourceComment.thread_id]
        }),
        projectKey
      );
      if (!importedComment) return { error: 'Import contains an invalid comment record.' };
      importedComment.id = freshId();
      comments.push(importedComment);
    }
    return { data: { threads: threads, comments: comments }, error: '' };
  }
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  // Pixel-art Clippy for the empty state — a wink at the Win9x era this widget riffs on.
  // K = outline/brows, W = eye white, P = pupil, S = paperclip wire.
  var CLIPPY_ART = [
    '...BB........BB...',
    '..B............B..',
    '...kkkk....kkkk...',
    '..kwwwwk..kwwwwk..',
    '..kwppwk..kwppwk..',
    '..kwppwk..kwppwk..',
    '..kwwwwk..kwwwwk..',
    '...kkkk....kkkk...',
    '......llllll......',
    '.....l......d.....',
    '....l..llll..d....',
    '....l.l....d.d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..l..d..d....',
    '....l..dddd..d....',
    '....l........d....',
    '.....l......d.....',
    '......dddddd......',
    '..................'
  ];
  function clippyArt() {
    var colors = {
      B: '#2b2f33', k: '#2b2f33', p: '#2b2f33',
      w: '#ffffff', c: '#ffffff',
      l: '#9aa4af', m: '#6f7883', d: '#4b535d'
    };
    var rows = CLIPPY_ART, h = rows.length, w = rows[0].length, px = 5, cells = '';
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var fill = colors[rows[y].charAt(x)];
        if (fill) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + fill + '"/>';
      }
    }
    return '<div class="dc-clippy" aria-hidden="true"><svg width="' + (w * px) + '" height="' + (h * px) +
      '" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      cells + '</svg></div>';
  }

  // --------------------------------------------------------------------------
  // Anchoring — how a pin remembers WHERE it was dropped, robust to layout.
  // --------------------------------------------------------------------------
  function cssEscape(s) { return (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&'); }
  function cssAttr(v) { return String(v).replace(/(["\\])/g, '\\$1'); }
  function safeQueryAll(sel, root) {
    try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    catch (e) { return []; }
  }
  function safeCount(sel, root) { return safeQueryAll(sel, root).length; }
  function safeMatches(node, sel) {
    try { return !!(node && node.matches && node.matches(sel)); }
    catch (e) { return false; }
  }
  function composedParent(node) {
    if (!node) return null;
    if (node.parentElement) return node.parentElement;
    var root = node.getRootNode && node.getRootNode();
    return root && root.host ? root.host : null;
  }
  function isCommentNode(node) {
    return !!(typeof S !== 'undefined' && S && S.host && node &&
      (node === S.host || (node.getRootNode && node.getRootNode() === S.shadow)));
  }
  function isRendered(node) {
    if (!node || !node.getBoundingClientRect || node.isConnected === false || isCommentNode(node)) return false;
    if (!node.getClientRects || !node.getClientRects().length) return false;
    var r = node.getBoundingClientRect();
    if (!(r.width > 0 || r.height > 0)) return false;
    try {
      var cs = getComputedStyle(node);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
    } catch (e) {}
    return true;
  }
  function fullText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function normText(s) { return fullText(s).slice(0, 180); }
  function canonicalText(s) {
    return fullText(s).toLowerCase().replace(/\d+(?:[.,]\d+)*/g, '#').replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();
  }
  function textSimilarity(a, b) {
    a = canonicalText(a); b = canonicalText(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length > 7 && b.length > 7 && (a.indexOf(b) !== -1 || b.indexOf(a) !== -1)) return 0.86;
    var aa = a.split(' '), bb = b.split(' '), set = {}, common = 0;
    aa.forEach(function (x) { if (x) set[x] = 1; });
    bb.forEach(function (x) { if (x && set[x]) common++; });
    return common / Math.max(aa.length, bb.length, 1);
  }

  // Stable attributes survive React re-renders far better than classes. Ignore
  // transient inspector attributes such as data-cursor-element-id.
  var STABLE_ATTRS = [
    'data-dc-id', 'data-dc-view', 'data-testid', 'data-test-id', 'data-cy', 'data-id',
    'data-key', 'data-row-key', 'data-item-id', 'data-entity-id',
    'data-garden-id', 'name', 'aria-label', 'aria-labelledby', 'href',
    'placeholder', 'alt', 'title', 'for', 'value', 'type', 'role'
  ];
  var STRONG_ATTRS = {
    id: 1, 'data-dc-id': 1, 'data-dc-view': 1, 'data-testid': 1, 'data-test-id': 1,
    'data-cy': 1, 'data-id': 1, 'data-key': 1, 'data-row-key': 1,
    'data-item-id': 1, 'data-entity-id': 1, name: 1, 'aria-label': 1,
    href: 1, placeholder: 1, alt: 1, 'for': 1
  };
  function queryRoot(node) {
    var root = node && node.getRootNode && node.getRootNode();
    return root && root.querySelectorAll ? root : document;
  }
  function captureAttrs(node) {
    var attrs = {};
    if (node && node.id) attrs.id = node.id;
    for (var i = 0; node && i < STABLE_ATTRS.length; i++) {
      var v = node.getAttribute && node.getAttribute(STABLE_ATTRS[i]);
      if (v) attrs[STABLE_ATTRS[i]] = v;
    }
    return attrs;
  }
  function hasStrongAttrs(attrs) {
    for (var k in (attrs || {})) if (attrs.hasOwnProperty(k) && STRONG_ATTRS[k]) return true;
    return false;
  }

  // A unique, root-local selector for one element (id or stable attribute).
  function stableToken(node) {
    if (!node || !node.tagName) return null;
    var root = queryRoot(node);
    var tag = node.tagName.toLowerCase();
    if (root === document && (node === document.body || node === document.documentElement)) return tag;
    if (node.id && safeCount('#' + cssEscape(node.id), root) === 1) return '#' + cssEscape(node.id);
    for (var i = 0; i < STABLE_ATTRS.length; i++) {
      var val = node.getAttribute && node.getAttribute(STABLE_ATTRS[i]);
      if (val) {
        var sel = tag + '[' + STABLE_ATTRS[i] + '="' + cssAttr(val) + '"]';
        if (safeCount(sel, root) === 1) return sel;
      }
    }
    return null;
  }
  function looksStableSelector(sel) {
    return !!(sel && sel.indexOf('>') === -1 &&
      (/^#/.test(sel) || /^(?:html|body)$/.test(sel) ||
       /\[(?:data-dc-id|data-testid|data-test-id|data-cy|data-id|data-key|data-row-key|data-item-id|data-entity-id|data-garden-id|name|aria-label|href|placeholder|alt|for)=/.test(sel)));
  }

  function cssPath(node) {
    if (!(node instanceof Element)) return '';
    var direct = stableToken(node);
    if (direct) return direct;
    var parts = [], n = node, depth = 0;
    while (n && n.nodeType === 1 && depth < 10) {
      var token = stableToken(n);
      if (token) { parts.unshift(token); break; }
      var seg = n.tagName.toLowerCase();
      var parent = n.parentElement;
      if (parent) {
        var same = Array.prototype.filter.call(parent.children, function (c) { return c.tagName === n.tagName; });
        if (same.length > 1) seg += ':nth-of-type(' + (same.indexOf(n) + 1) + ')';
      }
      parts.unshift(seg);
      n = parent;
      depth++;
    }
    return parts.join(' > ');
  }

  function descriptor(node) {
    if (!node || !node.tagName) return null;
    var raw = fullText(node.textContent);
    return {
      tag: node.tagName.toLowerCase(),
      attrs: captureAttrs(node),
      text: raw && raw.length <= 240 ? raw : ''
    };
  }
  function usefulContext(d, targetText) {
    return !!(d && (hasStrongAttrs(d.attrs) ||
      (d.text && canonicalText(d.text) !== canonicalText(targetText))));
  }
  function findContext(node, targetText) {
    var n = composedParent(node), fallback = null, depth = 0;
    while (n && depth++ < 7 && n !== document.body && n !== document.documentElement && !isCommentNode(n)) {
      var d = descriptor(n);
      if (!fallback && d) fallback = d;
      if (usefulContext(d, targetText)) return d;
      n = composedParent(n);
    }
    return fallback;
  }
  function descriptorMatches(node, d) {
    if (!node || !d || !node.tagName) return false;
    var strongSeen = false;
    for (var k in (d.attrs || {})) {
      if (!d.attrs.hasOwnProperty(k) || !STRONG_ATTRS[k]) continue;
      strongSeen = true;
      if (String(node.getAttribute(k) || '') === String(d.attrs[k])) return true;
    }
    if (strongSeen && !d.text) return false;
    if (d.text) {
      var candidateText = fullText(node.textContent);
      if (candidateText.length > Math.min(d.text.length * 1.8, d.text.length + 24)) return false;
      if (textSimilarity(candidateText, d.text) >= 0.72) return true;
    }
    return false;
  }
  function contextMatches(node, a) {
    if (!a || !a.context) return false;
    var n = composedParent(node), depth = 0;
    while (n && depth++ < 8 && n !== document.body && n !== document.documentElement && !isCommentNode(n)) {
      if (descriptorMatches(n, a.context)) return true;
      n = composedParent(n);
    }
    return false;
  }
  function countSameText(node, text) {
    if (!node || !node.tagName || !text) return 0;
    var nodes = safeQueryAll(node.tagName.toLowerCase(), queryRoot(node)), needle = canonicalText(text), count = 0;
    for (var i = 0; i < nodes.length; i++) if (canonicalText(nodes[i].textContent) === needle) count++;
    return count;
  }
  function isViewportAnchored(node) {
    var n = node, depth = 0;
    while (n && depth++ < 20 && n !== document.documentElement) {
      try { if (getComputedStyle(n).position === 'fixed') return true; } catch (e) {}
      n = composedParent(n);
    }
    return false;
  }
  function isScrollContainer(node) {
    if (!node || node === document.body || node === document.documentElement) return false;
    try {
      var cs = getComputedStyle(node);
      var scrollX = /^(?:auto|scroll|overlay)$/.test(cs.overflowX) &&
        node.scrollWidth > node.clientWidth;
      var scrollY = /^(?:auto|scroll|overlay)$/.test(cs.overflowY) &&
        node.scrollHeight > node.clientHeight;
      return scrollX || scrollY;
    } catch (e) { return false; }
  }
  function nearestScrollContainer(node) {
    var n = composedParent(node), depth = 0;
    while (n && depth++ < 30 && n !== document.body && n !== document.documentElement) {
      if (isScrollContainer(n)) return n;
      n = composedParent(n);
    }
    return null;
  }
  function captureScrollContext(node, clientX, clientY) {
    var scroller = nearestScrollContainer(node);
    if (!scroller) return null;
    var r = scroller.getBoundingClientRect();
    return {
      selector: cssPath(scroller),
      stableSelector: stableToken(scroller),
      tag: scroller.tagName ? scroller.tagName.toLowerCase() : null,
      attrs: captureAttrs(scroller),
      inShadow: queryRoot(scroller) !== document,
      contentX: clientX - r.left - scroller.clientLeft + scroller.scrollLeft,
      contentY: clientY - r.top - scroller.clientTop + scroller.scrollTop
    };
  }
  function chooseAnchorNode(node) {
    if (node && node.nodeType === 3) node = node.parentElement;
    if (!(node instanceof Element) || isCommentNode(node)) return document.body || document.documentElement;
    var interactive = node.closest && node.closest(
      'button,a[href],input,textarea,select,summary,label,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="option"]'
    );
    if (interactive && !isCommentNode(interactive)) node = interactive;
    else {
      var tag = node.tagName.toLowerCase();
      if (/^(?:path|use|g|rect|circle|line|polyline|polygon|ellipse)$/.test(tag)) {
        var svg = node.closest && node.closest('svg');
        if (svg) node = svg;
      }
    }
    var depth = 0;
    while (node && depth++ < 6 && !isRendered(node)) node = composedParent(node);
    return node instanceof Element && !isCommentNode(node) ? node : (document.body || document.documentElement);
  }
  function computeAnchor(node, clientX, clientY) {
    node = chooseAnchorNode(node);
    var r = node.getBoundingClientRect();
    var root = queryRoot(node);
    var text = normText(node.textContent);
    var pageX = clientX + window.scrollX, pageY = clientY + window.scrollY;
    var stable = stableToken(node);
    var surface = node === document.body || node === document.documentElement;
    var repeated = !!(text && countSameText(node, text) > 1);
    var context = findContext(node, text);
    return {
      version: 2,
      selector: cssPath(node),
      stableSelector: stable,
      tag: node.tagName ? node.tagName.toLowerCase() : null,
      attrs: captureAttrs(node),
      elementText: text,
      context: context,
      repeatedText: repeated,
      needsContext: !!(!stable && (repeated || !text) && usefulContext(context, text)),
      inShadow: root !== document,
      fixed: isViewportAnchored(node),
      surface: surface,
      relX: r.width ? clamp((clientX - r.left) / r.width, 0, 1) : 0.5,
      relY: r.height ? clamp((clientY - r.top) / r.height, 0, 1) : 0.5,
      pageX: pageX,
      pageY: pageY,
      pageRelX: pageX / (document.documentElement.scrollWidth || 1),
      pageRelY: pageY / (document.documentElement.scrollHeight || 1),
      viewportRelX: clientX / (window.innerWidth || 1),
      viewportRelY: clientY / (window.innerHeight || 1),
      scrollContext: captureScrollContext(node, clientX, clientY)
    };
  }
  function expectedPage(a) {
    a = a || {};
    return {
      x: a.pageX != null ? a.pageX :
        (a.pageRelX != null ? a.pageRelX : 0.5) * (document.documentElement.scrollWidth || 1),
      y: a.pageY != null ? a.pageY :
        (a.pageRelY != null ? a.pageRelY : 0.5) * (document.documentElement.scrollHeight || 1)
    };
  }
  function scrollContextPosition(a) {
    var c = a && a.scrollContext;
    if (!c || !Number.isFinite(c.contentX) || !Number.isFinite(c.contentY)) return null;
    var scroller = findBestNode(c, false);
    if (!scroller) return null;
    var r = scroller.getBoundingClientRect();
    var clientX = r.left + scroller.clientLeft + c.contentX - scroller.scrollLeft;
    var clientY = r.top + scroller.clientTop + c.contentY - scroller.scrollTop;
    var left = r.left + scroller.clientLeft;
    var top = r.top + scroller.clientTop;
    var right = left + scroller.clientWidth;
    var bottom = top + scroller.clientHeight;
    return {
      x: clientX,
      y: clientY,
      found: false,
      fallback: true,
      visible: clientX >= left && clientX <= right && clientY >= top && clientY <= bottom &&
        pointIsVisible(scroller, clientX, clientY),
      node: null,
      scrollNode: scroller,
      source: 'scroll'
    };
  }
  function fallbackPosition(a) {
    if (!a) return { x: 0, y: 0, found: false, fallback: true, visible: false, node: null, source: 'saved' };
    var scrollPos = scrollContextPosition(a);
    if (scrollPos) return scrollPos;
    var clientX, clientY;
    var hasViewportPoint = !!(a.fixed &&
      Number.isFinite(a.viewportRelX) && Number.isFinite(a.viewportRelY));
    var hasPagePoint = (Number.isFinite(a.pageX) && Number.isFinite(a.pageY)) ||
      (Number.isFinite(a.pageRelX) && Number.isFinite(a.pageRelY));
    if (hasViewportPoint) {
      clientX = a.viewportRelX * window.innerWidth;
      clientY = a.viewportRelY * window.innerHeight;
    } else {
      var exp = expectedPage(a);
      clientX = exp.x - window.scrollX;
      clientY = exp.y - window.scrollY;
    }
    return {
      x: clientX,
      y: clientY,
      found: false,
      fallback: true,
      visible: !!((hasViewportPoint || hasPagePoint) &&
        clientX >= 0 && clientY >= 0 &&
        clientX <= window.innerWidth && clientY <= window.innerHeight),
      node: null,
      source: 'saved'
    };
  }
  function expectedPoint(a) {
    var scrollPos = scrollContextPosition(a);
    if (scrollPos) return { x: scrollPos.x, y: scrollPos.y, client: true };
    if (a && a.fixed && a.viewportRelX != null && a.viewportRelY != null) {
      return { x: a.viewportRelX * window.innerWidth, y: a.viewportRelY * window.innerHeight, client: true };
    }
    var p = expectedPage(a || {});
    return { x: p.x, y: p.y, client: false };
  }
  function nodeCenter(node, clientSpace) {
    var r = node.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 + (clientSpace ? 0 : window.scrollX),
      y: r.top + r.height / 2 + (clientSpace ? 0 : window.scrollY)
    };
  }
  function collectOpenRoots(root, out) {
    if (!root || out.indexOf(root) !== -1) return;
    out.push(root);
    var nodes = safeQueryAll('*', root);
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].shadowRoot && !(typeof S !== 'undefined' && S && nodes[i].shadowRoot === S.shadow)) {
        collectOpenRoots(nodes[i].shadowRoot, out);
      }
    }
  }
  function searchRoots(a) {
    if (!a || !a.inShadow) return [document];
    var roots = [];
    collectOpenRoots(document, roots);
    return roots;
  }
  function queryAcross(sel, roots) {
    var out = [];
    for (var i = 0; i < roots.length; i++) out = out.concat(safeQueryAll(sel, roots[i]));
    return out;
  }
  function addCandidates(entries, nodes, source) {
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i], existing = null;
      for (var j = 0; j < entries.length; j++) if (entries[j].node === node) { existing = entries[j]; break; }
      if (existing) existing.source = Math.max(existing.source, source);
      else entries.push({ node: node, source: source });
    }
  }
  function directStableSelector(a) {
    if (!a) return '';
    return a.stableSelector || (looksStableSelector(a.selector) ? a.selector : '');
  }
  function hasStrongAttrMatch(node, a) {
    for (var k in ((a && a.attrs) || {})) {
      if (!a.attrs.hasOwnProperty(k) || !STRONG_ATTRS[k]) continue;
      if (String(node.getAttribute(k) || '') === String(a.attrs[k])) return true;
    }
    return false;
  }
  function collectCandidates(a, allowText) {
    var entries = [], roots = searchRoots(a), stable = directStableSelector(a);
    if (stable) addCandidates(entries, queryAcross(stable, roots), 100);
    if (a.selector && a.selector !== stable) addCandidates(entries, queryAcross(a.selector, roots), 55);
    if (a.attrs) {
      for (var k in a.attrs) {
        if (!a.attrs.hasOwnProperty(k) || !a.attrs[k]) continue;
        var sel = (a.tag || '*') + '[' + k + '="' + cssAttr(a.attrs[k]) + '"]';
        addCandidates(entries, queryAcross(sel, roots), STRONG_ATTRS[k] ? 72 : 38);
      }
    }
    if (allowText && a.elementText) {
      var nodes = queryAcross(a.tag || '*', roots);
      for (var i = 0; i < nodes.length; i++) {
        if (textSimilarity(nodes[i].textContent, a.elementText) >= 0.72) addCandidates(entries, [nodes[i]], 50);
      }
      if (!entries.length) {
        nodes = queryAcross('*', roots);
        for (i = 0; i < nodes.length; i++) {
          if (textSimilarity(nodes[i].textContent, a.elementText) >= 0.86) addCandidates(entries, [nodes[i]], 44);
        }
      }
    }
    return entries;
  }
  function candidateAcceptable(node, a, source) {
    if (!isRendered(node)) return false;
    if (a.tag && node.tagName && node.tagName.toLowerCase() !== a.tag && source < 90) return false;
    if (!a.version && a.selector && safeMatches(node, a.selector)) return true;
    var stable = directStableSelector(a);
    var stableMatch = !!(stable && safeMatches(node, stable));
    var strongMatch = hasStrongAttrMatch(node, a);
    var contextMatch = contextMatches(node, a);
    var similarity = a.elementText ? textSimilarity(node.textContent, a.elementText) : 0;
    if ((a.repeatedText || a.needsContext) && a.context && !contextMatch && !stableMatch) return false;
    if (stableMatch || strongMatch) return true;
    if (a.elementText) {
      if (similarity >= 0.55) return true;
      return !!(contextMatch && source >= 55);
    }
    return source >= 55 || contextMatch;
  }
  function candidateScore(node, a, source, exp) {
    var score = source;
    if (a.elementText) score += textSimilarity(node.textContent, a.elementText) * 35;
    if (contextMatches(node, a)) score += 28;
    if (hasStrongAttrMatch(node, a)) score += 22;
    var c = nodeCenter(node, exp.client);
    var dx = c.x - exp.x, dy = c.y - exp.y;
    var distance = Math.sqrt(dx * dx + dy * dy);
    score -= Math.min(18, distance / Math.max(window.innerWidth, window.innerHeight, 1) * 18);
    return score;
  }
  function findBestNode(a, allowText) {
    var entries = collectCandidates(a, allowText), exp = expectedPoint(a);
    var best = null, bestScore = -Infinity;
    for (var i = 0; i < entries.length; i++) {
      if (!candidateAcceptable(entries[i].node, a, entries[i].source)) continue;
      var score = candidateScore(entries[i].node, a, entries[i].source, exp);
      if (score > bestScore) { bestScore = score; best = entries[i].node; }
    }
    return best;
  }
  function cachedNodeMatches(node, a) {
    if (!isRendered(node)) return false;
    if (a.tag && node.tagName && node.tagName.toLowerCase() !== a.tag) return false;
    if (!a.version && a.selector && safeMatches(node, a.selector)) return true;
    var stable = directStableSelector(a);
    if (stable && safeMatches(node, stable)) return true;
    var strongMatch = hasStrongAttrMatch(node, a);
    if ((a.repeatedText || a.needsContext) && a.context && !contextMatches(node, a)) return false;
    if (a.elementText && textSimilarity(node.textContent, a.elementText) < 0.4 &&
        !strongMatch && !(a.context && contextMatches(node, a))) return false;
    return true;
  }
  function pointIsVisible(node, clientX, clientY) {
    if (!isRendered(node)) return false;
    if (clientX < 0 || clientY < 0 || clientX > window.innerWidth || clientY > window.innerHeight) return false;
    var n = composedParent(node), depth = 0;
    while (n && depth++ < 30) {
      if (n === document.body || n === document.documentElement) { n = composedParent(n); continue; }
      try {
        var cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
        var clipsX = /^(?:auto|scroll|hidden|clip)$/.test(cs.overflowX);
        var clipsY = /^(?:auto|scroll|hidden|clip)$/.test(cs.overflowY);
        if (clipsX || clipsY) {
          var r = n.getBoundingClientRect();
          if ((clipsX && (clientX < r.left || clientX > r.right)) ||
              (clipsY && (clientY < r.top || clientY > r.bottom))) return false;
        }
      } catch (e) {}
      n = composedParent(n);
    }
    return true;
  }
  function posFromNode(node, a) {
    var clientX, clientY;
    if (a.surface) {
      var exp = expectedPage(a);
      clientX = exp.x - window.scrollX;
      clientY = exp.y - window.scrollY;
    } else {
      var r = node.getBoundingClientRect();
      clientX = r.left + (a.relX != null ? a.relX : 0.5) * r.width;
      clientY = r.top + (a.relY != null ? a.relY : 0.5) * r.height;
    }
    return {
      x: clientX,
      y: clientY,
      found: true,
      visible: pointIsVisible(node, clientX, clientY),
      node: node,
      source: 'element'
    };
  }
  function resolveAnchor(a, allowText) {
    if (!a) return fallbackPosition(a);
    if (allowText === undefined) allowText = true;
    var node = findBestNode(a, allowText);
    if (node) return posFromNode(node, a);
    return fallbackPosition(a);
  }

  // --------------------------------------------------------------------------
  // Stores — same async interface, two backends.
  // --------------------------------------------------------------------------
  function LocalStore(projectKey) {
    this.key = 'dc:data:' + projectKey;
    this.projectKey = projectKey;
  }
  LocalStore.prototype._read = function () {
    try {
      var normalized = normalizeStoredData(
        JSON.parse(localStorage.getItem(this.key)) || { threads: [], comments: [] },
        this.projectKey
      );
      if (normalized.rejectedThreads || normalized.rejectedComments) {
        console.warn('[design-comments] ignored invalid local records:',
          normalized.rejectedThreads + ' thread(s), ' +
          normalized.rejectedComments + ' comment(s)');
      }
      return { threads: normalized.threads, comments: normalized.comments };
    }
    catch (e) { return { threads: [], comments: [] }; }
  };
  LocalStore.prototype._write = function (d) {
    try { localStorage.setItem(this.key, JSON.stringify(d)); }
    catch (e) { console.warn('[design-comments] local save failed:', e && e.message); }
  };
  LocalStore.prototype.getThreads = function () {
    var d = this._read();
    return Promise.resolve(d.threads.map(function (t) {
      return Object.assign({}, t, {
        comments: d.comments.filter(function (c) { return c.thread_id === t.id; }).sort(byCreated)
      });
    }).sort(byCreated));
  };
  LocalStore.prototype.createThread = function (t) {
    var d = this._read();
    var thread = Object.assign({}, t, { id: uuid(), created_at: new Date().toISOString() });
    d.threads.push(thread); this._write(d);
    return Promise.resolve(thread);
  };
  LocalStore.prototype.addComment = function (threadId, c) {
    var d = this._read();
    var comment = Object.assign({}, c, {
      id: uuid(), thread_id: threadId, project_key: this.projectKey, created_at: new Date().toISOString()
    });
    d.comments.push(comment); this._write(d);
    return Promise.resolve(comment);
  };
  LocalStore.prototype.setResolved = function (threadId, resolved) {
    var d = this._read();
    var t = d.threads.find(function (x) { return x.id === threadId; });
    if (t) t.resolved = resolved;
    this._write(d);
    return Promise.resolve();
  };
  LocalStore.prototype.remove = function (threadId) {
    var d = this._read();
    d.threads = d.threads.filter(function (t) { return t.id !== threadId; });
    d.comments = d.comments.filter(function (c) { return c.thread_id !== threadId; });
    this._write(d);
    return Promise.resolve();
  };
  LocalStore.prototype.renameAuthor = function (oldName, newName) {
    var d = this._read();
    function upd(arr) { arr.forEach(function (x) { if (x.created_by === oldName) x.created_by = newName; }); }
    upd(d.threads); upd(d.comments);
    this._write(d);
    return Promise.resolve();
  };
  LocalStore.prototype.dump = function () { return Promise.resolve(this._read()); };
  LocalStore.prototype.load = function (data) {
    var d = this._read();
    var normalized = normalizeStoredData(data, this.projectKey);
    if (normalized.rejectedThreads || normalized.rejectedComments ||
        normalized.threads.length !== data.threads.length ||
        normalized.comments.length !== data.comments.length) {
      return Promise.reject(new Error('Import contains invalid records.'));
    }
    var tIds = {}; d.threads.forEach(function (t) { tIds[t.id] = 1; });
    for (var i = 0; i < normalized.threads.length; i++) {
      if (tIds[normalized.threads[i].id]) {
        return Promise.reject(new Error('Import thread ID conflicts with existing data.'));
      }
      d.threads.push(normalized.threads[i]);
      tIds[normalized.threads[i].id] = 1;
    }
    var cIds = {}; d.comments.forEach(function (c) { cIds[c.id] = 1; });
    for (var j = 0; j < normalized.comments.length; j++) {
      if (cIds[normalized.comments[j].id]) {
        return Promise.reject(new Error('Import comment ID conflicts with existing data.'));
      }
      d.comments.push(normalized.comments[j]);
      cIds[normalized.comments[j].id] = 1;
    }
    this._write(d);
    return Promise.resolve();
  };

  function SupabaseStore(cfg) {
    this.base = cfg.supabaseUrl.replace(/\/+$/, '') + '/rest/v1';
    this.projectKey = cfg.projectKey;
    this.headers = {
      apikey: cfg.supabaseAnonKey,
      Authorization: 'Bearer ' + cfg.supabaseAnonKey,
      'Content-Type': 'application/json'
    };
  }
  SupabaseStore.prototype._req = function (path, opts) {
    opts = opts || {};
    var headers = Object.assign({}, this.headers, opts.headers || {});
    return fetch(this.base + path, Object.assign({}, opts, { headers: headers })).then(function (res) {
      return res.text().then(function (txt) {
        if (!res.ok) throw new Error('Supabase ' + res.status + ': ' + txt);
        return txt ? JSON.parse(txt) : null;
      });
    });
  };
  SupabaseStore.prototype.getThreads = function () {
    var self = this;
    var pk = 'eq.' + encodeURIComponent(this.projectKey);
    return Promise.all([
      self._req('/dc_threads?project_key=' + pk + '&order=created_at.asc'),
      self._req('/dc_comments?project_key=' + pk + '&order=created_at.asc')
    ]).then(function (res) {
      var normalized = normalizeStoredData(
        { threads: res[0] || [], comments: res[1] || [] },
        self.projectKey
      );
      if (normalized.rejectedThreads || normalized.rejectedComments) {
        console.warn('[design-comments] ignored invalid shared records:',
          normalized.rejectedThreads + ' thread(s), ' +
          normalized.rejectedComments + ' comment(s)');
      }
      return normalized.threads.map(function (t) {
        return Object.assign({}, t, {
          comments: normalized.comments.filter(function (c) { return c.thread_id === t.id; })
        });
      });
    });
  };
  SupabaseStore.prototype.createThread = function (t) {
    var self = this;
    var body = Object.assign({}, t, { project_key: this.projectKey });
    return this._req('/dc_threads', {
      method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body)
    }).then(function (rows) {
      var thread = rows && normalizeThreadRecord(rows[0], self.projectKey);
      if (!thread) throw new Error('Supabase returned an invalid thread record.');
      return thread;
    });
  };
  SupabaseStore.prototype.addComment = function (threadId, c) {
    var self = this;
    if (!validUuid(threadId)) return Promise.reject(new Error('Invalid thread ID.'));
    var body = Object.assign({}, c, { thread_id: threadId, project_key: this.projectKey });
    return this._req('/dc_comments', {
      method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body)
    }).then(function (rows) {
      var comment = rows && normalizeCommentRecord(rows[0], self.projectKey);
      if (!comment) throw new Error('Supabase returned an invalid comment record.');
      return comment;
    });
  };
  SupabaseStore.prototype.setResolved = function (threadId, resolved) {
    if (!validUuid(threadId)) return Promise.reject(new Error('Invalid thread ID.'));
    var pk = 'eq.' + encodeURIComponent(this.projectKey);
    return this._req('/dc_threads?id=eq.' + encodeURIComponent(threadId) + '&project_key=' + pk, {
      method: 'PATCH', body: JSON.stringify({ resolved: resolved })
    });
  };
  SupabaseStore.prototype.remove = function (threadId) {
    if (!validUuid(threadId)) return Promise.reject(new Error('Invalid thread ID.'));
    var pk = 'eq.' + encodeURIComponent(this.projectKey);
    return this._req(
      '/dc_threads?id=eq.' + encodeURIComponent(threadId) + '&project_key=' + pk,
      { method: 'DELETE' }
    );
  };
  SupabaseStore.prototype.renameAuthor = function (oldName, newName) {
    var pk = 'eq.' + encodeURIComponent(this.projectKey);
    var old = 'eq.' + encodeURIComponent(oldName);
    var body = JSON.stringify({ created_by: newName });
    return Promise.all([
      this._req('/dc_threads?project_key=' + pk + '&created_by=' + old, { method: 'PATCH', body: body }),
      this._req('/dc_comments?project_key=' + pk + '&created_by=' + old, { method: 'PATCH', body: body })
    ]);
  };
  SupabaseStore.prototype.dump = function () {
    var self = this;
    var pk = 'eq.' + encodeURIComponent(this.projectKey);
    return Promise.all([
      this._req('/dc_threads?project_key=' + pk + '&order=created_at.asc'),
      this._req('/dc_comments?project_key=' + pk + '&order=created_at.asc')
    ]).then(function (r) {
      var normalized = normalizeStoredData(
        { threads: r[0] || [], comments: r[1] || [] },
        self.projectKey
      );
      return { threads: normalized.threads, comments: normalized.comments };
    });
  };
  SupabaseStore.prototype.load = function (data) {
    var self = this, pk = this.projectKey;
    var normalized = normalizeStoredData(data, pk);
    if (normalized.rejectedThreads || normalized.rejectedComments ||
        normalized.threads.length !== data.threads.length ||
        normalized.comments.length !== data.comments.length) {
      return Promise.reject(new Error('Import contains invalid records.'));
    }
    function up(path, rows) {
      if (!rows || !rows.length) return Promise.resolve();
      return self._req(path, {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(rows)
      });
    }
    return up('/dc_threads', normalized.threads)
      .then(function () { return up('/dc_comments', normalized.comments); });
  };

  // --------------------------------------------------------------------------
  // State + identity
  // --------------------------------------------------------------------------
  var S = {
    cfg: null, store: null, online: false, isLocal: false, name: '',
    threads: [], commentMode: false, filter: 'open',
    host: null, shadow: null, ui: {}, activeThreadId: null,
    composerAddress: null, localStore: null, sharedStore: null, pollTimer: null
  };

  function getName() {
    try { return normalizedName(localStorage.getItem('dc:name') || ''); }
    catch (e) { return ''; }
  }
  function setName(n) {
    S.name = normalizedName(n);
    try { localStorage.setItem('dc:name', S.name); } catch (e) {}
  }

  // Local dev always runs OFFLINE (comments stay in this browser). A deployed
  // demo can enter SHARED mode after a successful Supabase connectivity read.
  function isLocalEnv() {
    if (location.protocol === 'file:') return true;
    var h = location.hostname || '';
    return h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' ||
           h === '::1' || h === '[::1]' || /\.local$/.test(h);
  }

  // Ignore empty values, unreplaced build placeholders (%VITE_X%), and template
  // dummies (YOUR-...), so leftover config does not trigger a pointless
  // connectivity probe against invalid Supabase values.
  function cleanCred(v) {
    if (v == null) return undefined;
    v = String(v).trim();
    if (!v || v.charAt(0) === '%' || /YOUR[-_]/i.test(v)) return undefined;
    return v;
  }

  function resolveConfig(user) {
    user = user || {};
    var d = (CURRENT_SCRIPT && CURRENT_SCRIPT.dataset) || {};
    var w = (window.CommentApp && window.CommentApp.config) || {};
    var enabled = pick(user.enabled, w.enabled, d.enabled);
    return {
      projectKey: String(pick(user.projectKey, w.projectKey, d.projectKey, 'default')).trim(),
      supabaseUrl: cleanCred(pick(user.supabaseUrl, w.supabaseUrl, d.supabaseUrl)),
      supabaseAnonKey: cleanCred(pick(user.supabaseAnonKey, w.supabaseAnonKey, d.supabaseAnonKey)),
      gitSha: pick(user.gitSha, w.gitSha, d.gitSha),
      branch: pick(user.branch, w.branch, d.branch),
      deployUrl: pick(user.deployUrl, w.deployUrl, d.deployUrl, location.origin),
      accent: pick(user.accent, w.accent, d.accent, '#4f46e5'),
      enabled: !(enabled === false || enabled === 'false')
    };
  }

  // --------------------------------------------------------------------------
  // Styles
  // --------------------------------------------------------------------------
  function styles(accent) {
    return '' +
':host{all:initial;--wf:#c0c0c0;--wh:#ffffff;--wl:#808080;--wd:#0a0a0a;--wt:#dfdfdf;--wn:#000080;--wnl:#1084d0;--wtl:#008080}' +
'*{box-sizing:border-box;font-family:Arial,sans-serif}' +
'.dc-overlay{position:fixed;inset:0;pointer-events:none;z-index:' + Z + '}' +
'.dc-pin{position:fixed;pointer-events:auto;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:0;' +
  'background:var(--wn);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;' +
  'border:2px solid;border-color:#fff var(--wd) var(--wd) #fff;box-shadow:3px 3px 0 rgba(0,0,0,.5)}' +
'.dc-pin:hover{filter:brightness(1.12)}' +
'.dc-pin:active{border-color:var(--wd) #fff #fff var(--wd)}' +
'.dc-pin__n{position:absolute;top:-8px;right:-8px;min-width:15px;height:15px;padding:0 2px;background:#ff0;color:#000;' +
  'font-size:10px;line-height:13px;text-align:center;border:1px solid #000}' +
'.dc-toolbar{position:fixed;left:50%;transform:translateX(-50%);bottom:0;z-index:' + (Z + 5) + ';display:flex;gap:4px;align-items:center;background:var(--wf);padding:3px;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-btn.dc-hide{align-self:flex-end;width:24px;height:18px}' +
'.dc-btn.dc-hide svg{width:12px;height:12px}' +
'.dc-toolbar.dc-collapsed{gap:0}' +
'.dc-toolbar.dc-collapsed .dc-status,.dc-toolbar.dc-collapsed .dc-list,.dc-toolbar.dc-collapsed .dc-toggle{display:none}' +
'.dc-status{pointer-events:auto;display:flex;align-items:center;justify-content:center;width:32px;height:32px;cursor:default}' +
'.dc-status__dot{width:14px;height:14px;border:1px solid #000;background:#808080}' +
'.dc-status--online .dc-status__dot{background:#008000}' +
'.dc-status--offline .dc-status__dot{background:#808080}' +
'.dc-tip{position:fixed;z-index:' + (Z + 20) + ';max-width:220px;background:#ffffe1;color:#000;border:1px solid #000;padding:3px 7px;font-size:11px;line-height:1.45;pointer-events:none;box-shadow:1px 1px 0 rgba(0,0,0,.4)}' +
'.dc-tip[hidden]{display:none}' +
'.dc-btn{pointer-events:auto;width:32px;height:32px;border:none;border-radius:0;background:var(--wf);color:#000;cursor:pointer;' +
  'display:flex;align-items:center;justify-content:center;position:relative;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-btn:active,.dc-toggle.active{box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wd),inset -2px -2px var(--wt),inset 2px 2px var(--wl)}' +
'.dc-toggle.active{background:var(--wn);color:#fff}' +
'.dc-btn svg{width:16px;height:16px;display:block}' +
'.dc-badge{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;padding:0 2px;background:#ff0;color:#000;' +
  'font-size:11px;font-weight:700;line-height:14px;text-align:center;border:1px solid #000}' +
'.dc-card{background:var(--wf);border-radius:0;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt),3px 3px 0 rgba(0,0,0,.4)}' +
'.dc-pop{position:fixed;z-index:' + (Z + 10) + ';width:300px;max-width:calc(100vw - 24px);padding:3px}' +
'.dc-pop__head,.dc-panel__head{display:flex;align-items:center;justify-content:space-between;gap:8px;' +
  'background:linear-gradient(90deg,var(--wn),var(--wnl));color:#fff;padding:3px 3px 3px 6px;min-height:22px}' +
'.dc-pop__head strong,.dc-panel__title{font-size:12px;font-weight:700;color:#fff;letter-spacing:.4px}' +
'.dc-x{border:none;border-radius:0;background:var(--wf);color:#000;cursor:pointer;width:18px;height:16px;font-size:12px;line-height:1;font-weight:700;' +
  'display:flex;align-items:center;justify-content:center;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-x:active{box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wd),inset -2px -2px var(--wt),inset 2px 2px var(--wl)}' +
'.dc-sub{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:5px 6px}' +
'.dc-meta{display:flex;flex-wrap:wrap;gap:4px;align-items:center}' +
'.dc-chip{background:var(--wf);border:1px solid;border-color:var(--wh) var(--wl) var(--wl) var(--wh);padding:1px 5px;font-size:11px;color:#000;white-space:nowrap}' +
'.dc-chip--res{background:var(--wtl);color:#fff;border-color:var(--wtl)}' +
'.dc-chip--nav{background:var(--wn);color:#fff;border-color:var(--wn);cursor:pointer}' +
'.dc-comments{max-height:280px;overflow:auto;padding:2px;margin:3px;background:#fff;' +
  'box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wl),inset -2px -2px var(--wt),inset 2px 2px var(--wd)}' +
'.dc-comment{display:flex;gap:8px;padding:6px}' +
'.dc-comment + .dc-comment{border-top:1px solid var(--wf)}' +
'.dc-avatar{flex:0 0 auto;width:26px;height:26px;border-radius:0;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;' +
  'border:2px solid;border-color:#fff var(--wd) var(--wd) #fff}' +
'.dc-comment__body{flex:1;min-width:0}' +
'.dc-comment__top{display:flex;gap:6px;align-items:baseline}' +
'.dc-comment__name{font-size:12px;font-weight:700;color:#000}' +
'.dc-comment__time{font-size:10px;color:var(--wl)}' +
'.dc-comment__text{font-size:12px;color:#000;line-height:1.5;white-space:pre-wrap;word-wrap:break-word;margin-top:2px}' +
'.dc-foot{padding:6px;display:flex;flex-direction:column;gap:6px}' +
'.dc-input,.dc-textarea{width:100%;border:none;border-radius:0;background:#fff;padding:4px 5px;font-size:12px;color:#000;resize:vertical;outline:none;font-family:inherit;' +
  'box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wl),inset -2px -2px var(--wt),inset 2px 2px var(--wd)}' +
'.dc-textarea{min-height:54px}' +
'.dc-row{display:flex;gap:6px;align-items:center;justify-content:space-between}' +
'.dc-actions{display:flex;gap:6px}' +
'.dc-b{border:none;border-radius:0;background:var(--wf);color:#000;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer;min-width:62px;font-family:inherit;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-b:active{box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wd),inset -2px -2px var(--wt),inset 2px 2px var(--wl)}' +
'.dc-b--primary{font-weight:700;outline:1px solid #000;outline-offset:1px}' +
'.dc-b:disabled{color:var(--wl);cursor:default}' +
'.dc-hint{font-size:10px;color:var(--wl)}' +
'.dc-panel{position:fixed;top:0;right:0;bottom:0;width:340px;max-width:92vw;background:var(--wf);z-index:' + (Z + 8) + ';' +
  'display:flex;flex-direction:column;padding:3px;transform:translateX(100%);transition:transform .15s steps(4,end);' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-panel.open{transform:translateX(0)}' +
'.dc-seg{display:flex;gap:4px;padding:6px}' +
'.dc-seg button{flex:1;border:none;border-radius:0;background:var(--wf);color:#000;padding:4px;font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-seg button.active{background:var(--wn);color:#fff;box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wd),inset -2px -2px var(--wt),inset 2px 2px var(--wl)}' +
'.dc-panel .dc-list{flex:1;overflow:auto;padding:2px;margin:0 3px 3px;background:#fff;' +
  'box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wl),inset -2px -2px var(--wt),inset 2px 2px var(--wd)}' +
'.dc-item{display:flex;gap:8px;padding:6px;cursor:pointer}' +
'.dc-item:hover{background:var(--wn)}' +
'.dc-item:hover .dc-item__text,.dc-item:hover .dc-item__meta span:not(.dc-chip){color:#fff}' +
'.dc-item__main{flex:1;min-width:0}' +
'.dc-item__text{font-size:12px;color:#000;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
'.dc-item__meta{margin-top:3px;font-size:10px;color:var(--wl);display:flex;gap:4px;flex-wrap:wrap;align-items:center}' +
'.dc-empty{display:flex;flex-direction:column;align-items:center;gap:12px;padding:28px 16px;text-align:center;color:var(--wl);font-size:12px;line-height:1.7}' +
'.dc-clippy{image-rendering:pixelated}' +
'.dc-clippy svg{display:block}' +
'.dc-me{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px;margin:0 3px 3px;flex-wrap:wrap}' +
'.dc-backup{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px;margin:0 3px;flex-wrap:wrap}' +
'.dc-divider{margin:3px 6px;border-top:1px solid var(--wl);border-bottom:1px solid var(--wh)}' +
'.dc-backup__txt{font-size:11px;color:var(--wl)}' +
'.dc-me__txt{font-size:12px;color:#000}' +
'.dc-me__input{flex:1;min-width:110px}' +
'.dc-namebar{display:flex;align-items:center;gap:6px;background:#fff;padding:3px 4px 3px 7px;box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wl),inset -2px -2px var(--wt),inset 2px 2px var(--wd)}' +
'.dc-namebar__label{font-size:11px;color:var(--wl)}' +
'.dc-namebar__name{font-size:12px;font-weight:700;color:#000;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
'.dc-namebar__edit{border:none;border-radius:0;background:var(--wf);color:#000;font-size:11px;padding:2px 8px;cursor:pointer;font-family:inherit;box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}' +
'.dc-namebar__edit:active{box-shadow:inset -1px -1px var(--wh),inset 1px 1px var(--wd),inset -2px -2px var(--wt),inset 2px 2px var(--wl)}' +
'.dc-comments::-webkit-scrollbar,.dc-panel .dc-list::-webkit-scrollbar,.dc-textarea::-webkit-scrollbar{width:16px;height:16px}' +
'.dc-comments::-webkit-scrollbar-track,.dc-panel .dc-list::-webkit-scrollbar-track,.dc-textarea::-webkit-scrollbar-track{background:#fff}' +
'.dc-comments::-webkit-scrollbar-thumb,.dc-panel .dc-list::-webkit-scrollbar-thumb,.dc-textarea::-webkit-scrollbar-thumb{background:var(--wf);' +
  'box-shadow:inset -1px -1px var(--wd),inset 1px 1px var(--wh),inset -2px -2px var(--wl),inset 2px 2px var(--wt)}';
  }

  // --------------------------------------------------------------------------
  // SVG icons
  // --------------------------------------------------------------------------
  var ICON_CHAT = '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><rect x="1" y="2" width="14" height="9"/><rect x="3" y="11" width="3" height="3"/></svg>';
  var ICON_LIST = '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><rect x="2" y="3" width="12" height="2"/><rect x="2" y="7" width="12" height="2"/><rect x="2" y="11" width="12" height="2"/></svg>';
  var ICON_CHEV_DOWN = '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><rect x="3" y="6" width="2" height="2"/><rect x="5" y="8" width="2" height="2"/><rect x="7" y="10" width="2" height="2"/><rect x="9" y="8" width="2" height="2"/><rect x="11" y="6" width="2" height="2"/></svg>';
  var ICON_CHEV_UP = '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><rect x="3" y="10" width="2" height="2"/><rect x="5" y="8" width="2" height="2"/><rect x="7" y="6" width="2" height="2"/><rect x="9" y="8" width="2" height="2"/><rect x="11" y="10" width="2" height="2"/></svg>';

  // --------------------------------------------------------------------------
  // UI construction
  // --------------------------------------------------------------------------
  function buildUI() {
    S.host = document.createElement('div');
    S.host.id = 'design-comments-root';
    // The zero-size host stays at the viewport origin; fixed Shadow DOM
    // descendants can cover the viewport without affecting application layout.
    S.host.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:' + Z;
    S.shadow = S.host.attachShadow({ mode: 'open' });
    document.documentElement.appendChild(S.host);

    var style = document.createElement('style');
    style.textContent = styles(S.cfg.accent);
    S.shadow.appendChild(style);

    var overlay = el('<div class="dc-overlay"></div>');
    var toolbar = el(
      '<div class="dc-toolbar">' +
        '<button class="dc-btn dc-hide" aria-label="Hide" data-tip="Hide">' + ICON_CHEV_DOWN + '</button>' +
        '<span class="dc-status"><span class="dc-status__dot"></span></span>' +
        '<button class="dc-btn dc-list" aria-label="All comments" data-tip="All comments">' + ICON_LIST + '<span class="dc-badge" hidden>0</span></button>' +
        '<button class="dc-btn dc-toggle" aria-label="Make a comment" data-tip="Make a comment">' + ICON_CHAT + '</button>' +
      '</div>'
    );
    S.shadow.appendChild(overlay);
    S.shadow.appendChild(toolbar);

    S.ui.tip = el('<div class="dc-tip" role="tooltip" hidden></div>');
    S.shadow.appendChild(S.ui.tip);

    S.ui.overlay = overlay;
    S.ui.toolbar = toolbar;
    S.ui.status = toolbar.querySelector('.dc-status');
    S.ui.toggle = toolbar.querySelector('.dc-toggle');
    S.ui.listBtn = toolbar.querySelector('.dc-list');
    S.ui.hideBtn = toolbar.querySelector('.dc-hide');
    S.ui.badge = toolbar.querySelector('.dc-badge');

    S.ui.toggle.addEventListener('click', function () { setCommentMode(!S.commentMode); });
    S.ui.listBtn.addEventListener('click', togglePanel);
    S.ui.hideBtn.addEventListener('click', function () { setHidden(!S.hidden); });
    S.ui.status.addEventListener('mouseenter', function () { showTip(S.ui.status.dataset.tip || '', S.ui.status, S.ui.status.dataset.tipTitle || ''); });
    S.ui.status.addEventListener('mouseleave', hideTip);
    [S.ui.hideBtn, S.ui.listBtn, S.ui.toggle].forEach(function (btn) {
      btn.addEventListener('mouseenter', function () { showTip(btn.dataset.tip || '', btn); });
      btn.addEventListener('mouseleave', hideTip);
    });
    applyStatus();

    S.hidden = false;
    try { S.hidden = localStorage.getItem('dc:hidden') === '1'; } catch (e) {}
    applyHidden();
  }

  // Win95-style hover tooltip — replaces the native browser title on the status
  // chip so the hint matches the widget's look.
  function showTip(text, anchorEl, title) {
    if (!S.ui.tip || !text) return;
    if (title) {
      S.ui.tip.textContent = '';
      var strong = document.createElement('strong');
      strong.textContent = title;
      S.ui.tip.appendChild(strong);
      S.ui.tip.appendChild(document.createElement('br'));
      S.ui.tip.appendChild(document.createTextNode(text));
    } else {
      S.ui.tip.textContent = text;
    }
    S.ui.tip.style.left = '-9999px';
    S.ui.tip.style.top = '-9999px';
    S.ui.tip.hidden = false;
    var r = anchorEl.getBoundingClientRect();
    var tw = S.ui.tip.offsetWidth, th = S.ui.tip.offsetHeight;
    var left = clamp(r.left + r.width / 2 - tw / 2, 6, window.innerWidth - tw - 6);
    var top = r.top - th - 6;
    if (top < 6) top = r.bottom + 6;
    S.ui.tip.style.left = left + 'px';
    S.ui.tip.style.top = top + 'px';
  }
  function hideTip() { if (S.ui.tip) S.ui.tip.hidden = true; }

  // Shows whether a Supabase read has established Shared mode or the widget is
  // currently using its local Offline store.
  function applyStatus() {
    if (!S.ui.status) return;
    var online = S.online;
    S.ui.status.classList.toggle('dc-status--online', online);
    S.ui.status.classList.toggle('dc-status--offline', !online);
    S.ui.status.removeAttribute('title');
    S.ui.status.dataset.tipTitle = online ? 'Online' : 'Offline';
    S.ui.status.dataset.tip = online
      ? 'Comments are shared with everyone viewing this demo.'
      : 'Comments are stored locally on your computer. No one else will see them.';
  }

  // Collapse the widget down to just the toggle handle (and hide all pins). The
  // handle keeps its on-screen spot so it never jumps; clicking it expands the
  // toolbar again. Persisted across reloads.
  function applyHidden() {
    if (S.ui.toolbar) {
      if (S.hidden) {
        // Pin the toolbar to its current left edge before collapsing so the
        // handle stays put instead of re-centering.
        var left = S.ui.toolbar.getBoundingClientRect().left;
        S.ui.toolbar.style.left = left + 'px';
        S.ui.toolbar.style.transform = 'none';
        S.ui.toolbar.classList.add('dc-collapsed');
      } else {
        S.ui.toolbar.classList.remove('dc-collapsed');
        S.ui.toolbar.style.left = '';
        S.ui.toolbar.style.transform = '';
      }
    }
    if (S.ui.overlay) S.ui.overlay.style.display = S.hidden ? 'none' : '';
    if (S.ui.hideBtn) {
      S.ui.hideBtn.innerHTML = S.hidden ? ICON_CHEV_UP : ICON_CHEV_DOWN;
      var hideLabel = S.hidden ? 'Show' : 'Hide';
      S.ui.hideBtn.setAttribute('aria-label', hideLabel);
      S.ui.hideBtn.dataset.tip = hideLabel;
      // Refresh the tooltip in place if it's already showing for this button.
      if (S.ui.tip && !S.ui.tip.hidden) showTip(hideLabel, S.ui.hideBtn);
    }
  }
  function setHidden(on) {
    S.hidden = on;
    try { localStorage.setItem('dc:hidden', on ? '1' : '0'); } catch (e) {}
    if (on) {
      closePanel();
      closePopover();
      closeComposer();
      setCommentMode(false);
    }
    applyHidden();
    if (!on) renderPins();
  }

  function setCommentMode(on) {
    S.commentMode = on;
    S.ui.toggle.classList.toggle('active', on);
    document.documentElement.style.cursor = on ? 'crosshair' : '';
    closeComposer();
  }

  // --------------------------------------------------------------------------
  // Pins
  // --------------------------------------------------------------------------
  function visibleThreads() {
    return S.threads.filter(function (t) {
      if (S.filter === 'open') return !t.resolved;
      if (S.filter === 'version') return sameVersion(t) ;
      return true;
    });
  }
  function sameVersion(t) {
    if (S.cfg.gitSha) return t.git_sha === S.cfg.gitSha;
    return t.deploy_url === S.cfg.deployUrl;
  }
  function normRoute(r) { r = r || '/'; return r.length > 1 ? r.replace(/\/+$/, '') : r; }
  function onThisRoute(t) { return normRoute(t.route) === normRoute(location.pathname); }

  // --------------------------------------------------------------------------
  // View identity — pins belong to the *view* they were created on, not just
  // the URL path. Many SPAs swap "views" (e.g. a list vs. an opened detail/tab)
  // WITHOUT changing location.pathname: the difference lives in the query
  // string, the hash, or purely in framework state (React state, etc.). A
  // route-only filter then leaks a pin onto every view that shares the path.
  // To scope pins correctly we build a "view key" from, in order of reliability:
  //   1. pathname                (always)
  //   2. search (?a=b)           (query-param routing)
  //   3. hash, but ONLY hash-router style (#/x, #!/x). Plain in-page anchors
  //      (#section) are for scrolling and must NOT scope pins, or we'd hide a
  //      pin the moment the user clicks an anchor link.
  //   4. a lightweight DOM signature of the current view (its <h1> set + the
  //      first <h2>). These stay stable within a view but differ across views,
  //      so they distinguish state-only navigations that touch no URL.
  // The signature degrades gracefully: when it can't be read it is empty and we
  // fall back to route-only matching, so we never over-hide legitimate pins.

  // Strip our own deep-link token (#dc-thread=ID) from a hash, keep the rest.
  function cleanHash(h) {
    h = (h || '').replace(/^#/, '');
    h = h.replace(/(^|&)dc-thread=[^&]*/g, '');
    h = h.replace(/^&+/, '').replace(/&+$/, '');
    return h ? '#' + h : '';
  }
  // Only hash-router style hashes act as a view key; plain anchors do not.
  function routeHash(h) {
    var ch = cleanHash(h);
    return /^#!?\//.test(ch) ? ch : '';
  }
  function headingText(node) {
    return isRendered(node) ? (node.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }
  // A stable-but-distinguishing fingerprint of the current view's main content.
  // <h1>s are collected (they don't change as side panels/tabs toggle) plus the
  // first <h2> (the page/detail title). Empty string when nothing is readable.
  function computeViewSig() {
    try {
      var parts = [], i, txt, nodes;
      nodes = document.querySelectorAll('h1');
      for (i = 0; i < nodes.length; i++) { txt = headingText(nodes[i]); if (txt) parts.push(txt); }
      var firstH2 = '';
      nodes = document.querySelectorAll('h2');
      for (i = 0; i < nodes.length; i++) { txt = headingText(nodes[i]); if (txt) { firstH2 = txt; break; } }
      if (!parts.length && !firstH2) return '';
      return (parts.join(' \u00b7 ') + ' \u2016 ' + firstH2).toLowerCase().slice(0, 240);
    } catch (e) { return ''; }
  }
  // The set of visible h1/h2 headings (in DOM order). Used for tolerant view
  // matching: secondary UI (side panels, drawers) can add or remove their OWN
  // headings without changing the main view, so we compare heading SETS by
  // containment rather than demanding an identical signature.
  function viewHeads() {
    try {
      var out = [], nodes = document.querySelectorAll('h1, h2'), i, t;
      for (i = 0; i < nodes.length; i++) {
        t = headingText(nodes[i]);
        if (t) out.push(t.toLowerCase().slice(0, 120));
      }
      return out;
    } catch (e) { return []; }
  }
  // True when one heading set is contained in the other (either direction) — i.e.
  // they describe the same view and only differ by a transient panel's heading.
  function headsCompatible(a, b) {
    var small = a.length <= b.length ? a : b;
    var big = a.length <= b.length ? b : a;
    var set = {}, i;
    for (i = 0; i < big.length; i++) set[big[i]] = 1;
    for (i = 0; i < small.length; i++) if (!set[small[i]]) return false;
    return true;
  }
  // The main title of a legacy signature (the part after the separator), so older
  // pins also ignore transient panel headings that pollute the h1 portion.
  function sigMainTitle(sig) {
    var idx = (sig || '').indexOf(' \u2016 ');
    return idx >= 0 ? sig.slice(idx + 3) : (sig || '');
  }
  function currentViewMarker() {
    try {
      var nodes = document.querySelectorAll('[data-dc-view]');
      for (var i = 0; i < nodes.length; i++) {
        if (!isRendered(nodes[i])) continue;
        var value = fullText(nodes[i].getAttribute('data-dc-view')).slice(0, 240);
        if (value) return value;
      }
    } catch (e) {}
    return '';
  }
  function currentView() {
    return {
      pathname: location.pathname,
      search: location.search || '',
      hash: routeHash(location.hash),
      key: currentViewMarker(),
      sig: computeViewSig(),
      heads: viewHeads()
    };
  }
  // String form, used to detect when the *view* (not just the path) changed.
  function currentViewKey() {
    var v = currentView();
    return normRoute(v.pathname) + '\u0001' + v.search + '\u0001' + v.hash +
      '\u0001' + v.key + '\u0001' + v.sig;
  }
  function currentAddressKey() {
    return normRoute(location.pathname) + '\u0001' + (location.search || '') + '\u0001' + routeHash(location.hash);
  }
  // The richer view key persisted on a thread (new threads only). It lives
  // inside the existing `anchor` JSON, so neither LocalStore nor SupabaseStore
  // needs a new field/column.
  function threadView(t) { return (t && t.anchor && t.anchor.view) || null; }
  function onThisViewMarker(t, key) {
    var v = threadView(t);
    return !(v && v.key) || v.key === key;
  }
  function safeThreadNavigationPath(t) {
    if (!t || !validUuid(t.id)) return null;
    var route = normalizedPath(t.route);
    var view = threadView(t) || {};
    var search = normalizedSearch(view.s);
    var appHash = normalizedRouteHash(view.h);
    if (route === null || search === null || appHash === null) return null;
    var separator = appHash ? appHash + '&' : '#';
    var candidate = route + search + separator + 'dc-thread=' + encodeURIComponent(t.id);
    try {
      var origin = navigationOrigin();
      var parsed = new URL(candidate, origin);
      if (parsed.origin !== origin || parsed.pathname.charAt(0) !== '/') return null;
      return parsed.pathname + parsed.search + parsed.hash;
    } catch (e) { return null; }
  }
  function captureView() {
    return {
      s: location.search || '',
      h: routeHash(location.hash),
      key: currentViewMarker(),
      sig: computeViewSig(),
      heads: viewHeads()
    };
  }
  function onThisAddress(t, cv) {
    if (!onThisRoute(t)) return false;
    var v = threadView(t);
    if (!v) return true;
    cv = cv || currentView();
    if (v.s != null && v.s !== cv.search) return false;
    if (v.h != null && v.h !== cv.hash) return false;
    if (v.key && v.key !== cv.key) return false;
    return true;
  }
  // Does thread `t` belong to the view currently on screen?
  function onThisView(t, cv) {
    if (!onThisAddress(t, cv)) return false;
    var v = threadView(t);
    if (!v) return true;                          // legacy thread → route-only match
    cv = cv || currentView();
    if (v.s != null && v.s !== cv.search) return false;
    if (v.h != null && v.h !== cv.hash) return false;
    // Tolerant heading-set match (new threads store `heads`): a side panel that
    // adds its own heading must NOT hide a pin that belongs to the main view.
    // Exclude only when both sets are non-empty AND neither contains the other
    // (a genuinely different view).
    if (v.heads && cv.heads) {
      if (v.heads.length && cv.heads.length && !headsCompatible(v.heads, cv.heads)) return false;
      return true;
    }
    // Legacy threads (no `heads`): compare only the main title, ignoring the h1
    // portion that transient panels pollute. Both sides must be known to exclude.
    if (v.sig && cv.sig && sigMainTitle(v.sig) !== sigMainTitle(cv.sig)) return false;
    return true;
  }
  function onThisFallbackView(t, cv) {
    if (!onThisAddress(t, cv)) return false;
    var v = threadView(t);
    if (!v) return true;
    cv = cv || currentView();
    if (v.key) {
      if (v.key !== cv.key) return false;
      if (v.sig && cv.sig) return v.sig === cv.sig;
      if (v.heads && cv.heads && v.heads.length && cv.heads.length) {
        if (v.heads.length !== cv.heads.length) return false;
        for (var k = 0; k < v.heads.length; k++) if (v.heads[k] !== cv.heads[k]) return false;
      }
      return true;
    }
    if (v.sig && cv.sig) return v.sig === cv.sig;
    if (v.heads && cv.heads && v.heads.length && cv.heads.length) {
      if (v.heads.length !== cv.heads.length) return false;
      for (var i = 0; i < v.heads.length; i++) if (v.heads[i] !== cv.heads[i]) return false;
      return true;
    }
    return !(t.anchor && t.anchor.version);
  }

  // Re-filter pins when the SPA view changes (no full reload happens, so pins
  // would otherwise linger / follow the user to another view — even when the
  // path is unchanged and only the query/hash/state/DOM changed).
  var lastViewKey = null;
  function onRouteMaybeChanged() {
    var k = currentViewKey();
    if (k === lastViewKey) return;
    lastViewKey = k;
    if (S.ui.composer && S.composerAddress !== currentAddressKey()) closeComposer();
    // Keep an open comment popover if it still belongs to the current view, so a
    // deep-linked/just-opened comment doesn't close itself when the SPA finishes
    // rendering and the view signature shifts. Only close once we've actually
    // moved to a view the thread doesn't belong to.
    if (S.ui.pop && S.activeThreadId) {
      var openT = S.threads.find(function (x) { return x.id === S.activeThreadId; });
      if (!openT || !onThisView(openT, currentView())) closePopover();
    }
    renderPins();
    if (S.ui.panel && S.ui.panel.classList.contains('open')) renderPanel();
  }

  function placePin(pin, pos, allowFallback) {
    var show = !!(pos && pos.visible && (pos.found || allowFallback));
    pin.style.display = show ? '' : 'none';
    pin.dataset.positionSource = (pos && pos.source) || (pos && pos.found ? 'element' : 'saved');
    if (!pos) return;
    pin.style.left = pos.x + 'px';
    pin.style.top = pos.y + 'px';
  }

  function renderPins() {
    if (S.hidden) { if (S.ui.overlay) S.ui.overlay.innerHTML = ''; return; }
    S.ui.overlay.innerHTML = '';
    var cv = currentView();
    var list = visibleThreads().filter(function (t) { return onThisView(t, cv); });
    list.forEach(function (t, i) {
      var pos = resolveAnchor(t.anchor);
      var pin = el('<button class="dc-pin"></button>');
      pin.style.background = t.resolved ? '#008080' : colorFor(t.created_by);
      pin.classList.toggle('dc-pin--resolved', !!t.resolved);
      pin.textContent = initials(t.created_by);
      if (t.comments && t.comments.length > 1) {
        var n = el('<span class="dc-pin__n"></span>');
        n.textContent = t.comments.length;
        pin.appendChild(n);
      }
      pin.dataset.id = t.id;
      pin._node = pos.node;
      pin._lastText = Date.now();
      pin._allowFallback = onThisFallbackView(t, cv);
      placePin(pin, pos, pin._allowFallback);
      pin.title = (t.created_by || '') + ' — ' + ((t.comments[0] && t.comments[0].body) || '');
      pin.addEventListener('click', function (e) {
        e.stopPropagation();
        openThread(t.id, e.clientX, e.clientY);
      });
      S.ui.overlay.appendChild(pin);
    });
    ensureRepositionLoop();
  }

  function repositionPins() {
    if (!S.ui.overlay || S.hidden) return;
    var pins = S.ui.overlay.querySelectorAll('.dc-pin');
    var map = {};
    var viewMarker = currentViewMarker();
    S.threads.forEach(function (t) { map[t.id] = t; });
    pins.forEach(function (pin) {
      var t = map[pin.dataset.id];
      if (!t) return;
      // Keep the hot path lightweight; the mutation observer handles full
      // heading-based view matching when the DOM changes.
      if (!onThisViewMarker(t, viewMarker)) {
        pin.style.display = 'none';
        return;
      }
      var a = t.anchor || {};
      // Fast path: the cached element is still live on screen — just re-read its
      // box. This runs every frame so the pin tracks scrolling and layout shifts
      // without an expensive DOM lookup.
      var now = Date.now();
      if (pin._node && pin._node.isConnected && isRendered(pin._node)) {
        if ((now - (pin._lastIdentity || 0)) > 400) {
          pin._lastIdentity = now;
          if (!cachedNodeMatches(pin._node, a)) pin._node = null;
        }
        if (pin._node) {
          var p = posFromNode(pin._node, a);
          placePin(pin, p, pin._allowFallback);
          return;
        }
      }
      // Cache miss (element re-rendered or removed). Retry with the cheap
      // strategies every frame; gate the expensive text scan to a few times a
      // second so a moved element can still be recovered without hurting perf.
      var allowText = (now - (pin._lastText || 0)) > 500;
      if (allowText) pin._lastText = now;
      var pos = resolveAnchor(a, allowText);
      pin._node = pos.node;
      placePin(pin, pos, pin._allowFallback);
    });
  }

  // --------------------------------------------------------------------------
  // Composer (new thread)
  // --------------------------------------------------------------------------
  function closeComposer() {
    if (S.ui.composer) { S.ui.composer.remove(); S.ui.composer = null; }
    S.composerAddress = null;
  }
  // Reusable name field: editable input the first time, then a read-only field
  // with an Edit button. Editing + changing the name propagates to past comments.
  function createNameField(container) {
    var editing = !S.name;
    var changeCb = null;
    var input = null;
    function paint() {
      if (editing) {
        container.innerHTML = '<input class="dc-input dc-name" maxlength="' + LIMITS.name + '" placeholder="Your name" />';
        input = container.querySelector('.dc-name');
        input.value = S.name || '';
        input.addEventListener('input', function () { if (changeCb) changeCb(); });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && S.name) { e.stopPropagation(); editing = false; paint(); if (changeCb) changeCb(); }
        });
        setTimeout(function () { try { input.focus(); } catch (e) {} }, 0);
      } else {
        input = null;
        container.innerHTML =
          '<div class="dc-namebar">' +
          '<span class="dc-namebar__name">' + esc(S.name) + '</span>' +
          '<button class="dc-namebar__edit" type="button" data-edit>Change name</button></div>';
        container.querySelector('[data-edit]').addEventListener('click', function () {
          editing = true; paint(); if (changeCb) changeCb();
        });
      }
    }
    paint();
    return {
      isValid: function () { return !!(editing ? (input && normalizedName(input.value)) : S.name); },
      onChange: function (cb) { changeCb = cb; },
      commit: function () {
        var name = editing && input ? normalizedName(input.value) : (S.name || '');
        if (!name || name === S.name) return Promise.resolve(S.name);
        var old = S.name;
        setName(name);
        return Promise.resolve(old ? S.store.renameAuthor(old, name) : null).then(function () { return name; });
      }
    };
  }

  function openComposer(clientX, clientY, anchor) {
    closeComposer();
    closePopover();
    var pop = el(
      '<div class="dc-pop dc-card">' +
        '<div class="dc-pop__head"><strong>New comment</strong>' +
          '<button class="dc-x" data-close>&times;</button></div>' +
        '<div class="dc-foot">' +
          '<div class="dc-namewrap"></div>' +
          '<textarea class="dc-textarea dc-body" maxlength="' + LIMITS.comment + '" placeholder="Leave feedback\u2026"></textarea>' +
          '<div class="dc-row"><span class="dc-hint">' + esc(location.pathname) +
            (S.cfg.gitSha ? ' \u00b7 ' + esc(shortSha(S.cfg.gitSha)) : '') + '</span>' +
            '<div class="dc-actions">' +
              '<button class="dc-b dc-b--ghost" data-close>Cancel</button>' +
              '<button class="dc-b dc-b--primary" data-send disabled>Comment</button>' +
            '</div></div>' +
        '</div>' +
      '</div>'
    );
    S.shadow.appendChild(pop);
    S.ui.composer = pop;
    S.composerAddress = currentAddressKey();
    placeFixed(pop, clientX, clientY);

    var body = pop.querySelector('.dc-body');
    var nameField = createNameField(pop.querySelector('.dc-namewrap'));
    var send = pop.querySelector('[data-send]');
    function validate() {
      send.disabled = !normalizedComment(body.value) || !nameField.isValid();
    }
    nameField.onChange(validate);
    body.addEventListener('input', validate);
    pop.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', function () { closeComposer(); setCommentMode(false); });
    });
    body.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !send.disabled) submit();
    });
    send.addEventListener('click', submit);
    if (S.name) setTimeout(function () { body.focus(); }, 0);
    validate();

    function submit() {
      var commentBody = normalizedComment(body.value);
      if (!commentBody || !nameField.isValid()) return;
      send.disabled = true;
      nameField.commit().then(function () {
        return S.store.createThread({
          project_key: S.cfg.projectKey,
          route: location.pathname,
          // The richer view key (search/hash/DOM-signature) rides inside the
          // anchor JSON so no store/schema change is needed.
          anchor: Object.assign({}, anchor, { view: captureView() }),
          resolved: false,
          git_sha: S.cfg.gitSha || null,
          branch: S.cfg.branch || null,
          deploy_url: S.cfg.deployUrl || null,
          viewport: { w: window.innerWidth, h: window.innerHeight },
          created_by: S.name
        });
      }).then(function (created) {
        return S.store.addComment(created.id, { body: commentBody, created_by: S.name });
      }).then(function () {
        closeComposer(); setCommentMode(false);
        return refresh();
      }).catch(function (err) { alert('Could not save comment: ' + err.message); send.disabled = false; });
    }
  }

  // --------------------------------------------------------------------------
  // Thread popover (read + reply + resolve)
  // --------------------------------------------------------------------------
  function closePopover() {
    if (S.ui.pop) { S.ui.pop.remove(); S.ui.pop = null; }
    S.activeThreadId = null;
  }
  function openThread(id, clientX, clientY) {
    closeComposer();
    var t = S.threads.find(function (x) { return x.id === id; });
    if (!t) return;
    S.activeThreadId = id;
    var pos = resolveAnchor(t.anchor);
    var x = clientX != null ? clientX : pos.x;
    var y = clientY != null ? clientY : pos.y;
    renderThreadPopover(t, x, y);
  }
  function renderThreadPopover(t, x, y) {
    if (S.ui.pop) S.ui.pop.remove();
    var comments = (t.comments || []).map(function (c) {
      return '<div class="dc-comment">' +
        '<div class="dc-avatar" style="background:' + colorFor(c.created_by) + '">' + esc(initials(c.created_by)) + '</div>' +
        '<div class="dc-comment__body"><div class="dc-comment__top">' +
          '<span class="dc-comment__name">' + esc(c.created_by) + '</span>' +
          '<span class="dc-comment__time">' + esc(timeAgo(c.created_at)) + '</span></div>' +
          '<div class="dc-comment__text">' + esc(c.body) + '</div></div></div>';
    }).join('');

    var meta = '<span class="dc-chip">' + esc(t.route || '/') + '</span>';
    if (t.git_sha) meta += '<span class="dc-chip">' + esc(shortSha(t.git_sha)) + (t.branch ? ' \u00b7 ' + esc(t.branch) : '') + '</span>';
    if (t.resolved) meta += '<span class="dc-chip dc-chip--res">Resolved</span>';

    var pop = el(
      '<div class="dc-pop dc-card">' +
        '<div class="dc-pop__head"><strong>Comment</strong>' +
          '<button class="dc-x" data-close>&times;</button></div>' +
        '<div class="dc-sub"><div class="dc-meta">' + meta + '</div></div>' +
        '<div class="dc-comments">' + comments + '</div>' +
        '<div class="dc-foot">' +
          '<div class="dc-namewrap"></div>' +
          '<textarea class="dc-textarea dc-reply" maxlength="' + LIMITS.comment + '" placeholder="Reply\u2026"></textarea>' +
          '<div class="dc-row">' +
            '<button class="dc-b dc-b--ghost" data-resolve>' + (t.resolved ? 'Reopen' : 'Resolve') + '</button>' +
            '<div class="dc-actions">' +
              '<button class="dc-b dc-b--ghost" data-delete title="Delete thread">Delete</button>' +
              '<button class="dc-b dc-b--primary" data-reply disabled>Reply</button>' +
            '</div></div>' +
        '</div>' +
      '</div>'
    );
    S.shadow.appendChild(pop);
    S.ui.pop = pop;
    placeFixed(pop, x, y);

    var reply = pop.querySelector('.dc-reply');
    var nameField = createNameField(pop.querySelector('.dc-namewrap'));
    var replyBtn = pop.querySelector('[data-reply]');
    var cm = pop.querySelector('.dc-comments');
    cm.scrollTop = cm.scrollHeight;
    function validate() {
      replyBtn.disabled = !normalizedComment(reply.value) || !nameField.isValid();
    }
    nameField.onChange(validate);
    reply.addEventListener('input', validate);
    reply.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !replyBtn.disabled) doReply();
    });
    pop.querySelector('[data-close]').addEventListener('click', closePopover);
    replyBtn.addEventListener('click', doReply);
    pop.querySelector('[data-resolve]').addEventListener('click', function () {
      S.store.setResolved(t.id, !t.resolved).then(refresh).then(function () {
        var nt = S.threads.find(function (x) { return x.id === t.id; });
        if (nt) renderThreadPopover(nt, x, y);
      }).catch(function (err) { alert('Could not update comment: ' + err.message); });
    });
    pop.querySelector('[data-delete]').addEventListener('click', function () {
      if (!confirm('Delete this whole thread?')) return;
      S.store.remove(t.id).then(function () { closePopover(); return refresh(); })
        .catch(function (err) { alert('Could not delete: ' + err.message); });
    });

    function doReply() {
      var replyBody = normalizedComment(reply.value);
      if (!replyBody || !nameField.isValid()) return;
      replyBtn.disabled = true;
      nameField.commit().then(function () {
        return S.store.addComment(t.id, { body: replyBody, created_by: S.name });
      }).then(function () {
        return refresh();
      }).then(function () {
        var nt = S.threads.find(function (x) { return x.id === t.id; });
        if (nt) renderThreadPopover(nt, x, y);
      }).catch(function (err) { alert('Could not reply: ' + err.message); replyBtn.disabled = false; });
    }
  }

  function placeFixed(pop, x, y) {
    pop.style.left = '-9999px'; pop.style.top = '-9999px';
    requestAnimationFrame(function () {
      var w = pop.offsetWidth, h = pop.offsetHeight;
      var left = clamp(x + 14, 8, window.innerWidth - w - 8);
      var top = clamp(y + 14, 8, window.innerHeight - h - 8);
      if (y + 14 + h > window.innerHeight) top = clamp(y - h - 14, 8, window.innerHeight - h - 8);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    });
  }

  // --------------------------------------------------------------------------
  // Side panel (all comments + filters)
  // --------------------------------------------------------------------------
  function togglePanel() {
    if (S.ui.panel && S.ui.panel.classList.contains('open')) { closePanel(); return; }
    openPanel();
  }
  function closePanel() { if (S.ui.panel) S.ui.panel.classList.remove('open'); }
  // Local comments live in this browser only (cleared if the user wipes site
  // data). Export writes a JSON backup; Import merges one back in (also handy for
  // handing comments to a teammate).
  function exportComments() {
    Promise.resolve(S.store.dump()).then(function (data) {
      var payload = {
        project_key: S.cfg.projectKey,
        exported_at: new Date().toISOString(),
        threads: data.threads || [],
        comments: data.comments || []
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'comment-app-' + (S.cfg.projectKey || 'comments') + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }).catch(function (e) { alert('Could not export comments: ' + e.message); });
  }
  function importComments(file) {
    if (!file || file.size > LIMITS.importBytes) {
      alert('Import files must be 2 MB or smaller.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try { data = JSON.parse(reader.result); }
      catch (e) { alert('That file is not valid JSON.'); return; }
      var prepared = prepareImport(data, S.cfg.projectKey);
      if (prepared.error) { alert(prepared.error); return; }
      Promise.resolve(S.store.load(prepared.data)).then(refresh).then(function () {
        if (S.ui.panel && S.ui.panel.classList.contains('open')) renderPanel();
      }).catch(function (e) { alert('Could not import comments: ' + e.message); });
    };
    reader.readAsText(file);
  }

  function openPanel() {
    if (!S.ui.panel) {
      var panel = el(
        '<div class="dc-panel">' +
          '<div class="dc-panel__head"><span class="dc-panel__title">Comments</span>' +
            '<button class="dc-x" data-close>&times;</button></div>' +
          '<div class="dc-seg">' +
            '<button data-f="open">Open</button>' +
            '<button data-f="all">All</button>' +
            '<button data-f="version">This version</button>' +
          '</div>' +
          '<div class="dc-list"></div>' +
          '<div class="dc-backup">' +
            '<span class="dc-backup__txt">Stored in this browser \u2014 Export before clearing browser data.</span>' +
            '<div class="dc-actions">' +
              '<button class="dc-b dc-b--ghost" data-export>Export</button>' +
              '<button class="dc-b dc-b--ghost" data-import>Import</button>' +
            '</div>' +
            '<input type="file" accept="application/json,.json" data-import-file hidden />' +
          '</div>' +
          '<div class="dc-divider"></div>' +
          '<div class="dc-me"></div>' +
        '</div>'
      );
      S.shadow.appendChild(panel);
      S.ui.panel = panel;
      panel.querySelector('[data-close]').addEventListener('click', closePanel);
      panel.querySelectorAll('.dc-seg button').forEach(function (b) {
        b.addEventListener('click', function () { S.filter = b.dataset.f; renderPins(); renderPanel(); });
      });
      panel.querySelector('[data-export]').addEventListener('click', exportComments);
      var importFile = panel.querySelector('[data-import-file]');
      panel.querySelector('[data-import]').addEventListener('click', function () { importFile.click(); });
      importFile.addEventListener('change', function () {
        if (importFile.files && importFile.files[0]) importComments(importFile.files[0]);
        importFile.value = '';
      });
    }
    renderPanel();
    requestAnimationFrame(function () { S.ui.panel.classList.add('open'); });
  }
  function renderPanel() {
    if (!S.ui.panel) return;
    var counts = {
      open: S.threads.filter(function (t) { return !t.resolved; }).length,
      all: S.threads.length,
      version: S.threads.filter(function (t) { return sameVersion(t); }).length
    };
    var labels = { open: 'Open', all: 'All', version: 'This version' };
    S.ui.panel.querySelectorAll('.dc-seg button').forEach(function (b) {
      var f = b.dataset.f;
      b.classList.toggle('active', f === S.filter);
      var n = counts[f] || 0;
      b.textContent = labels[f] + (n > 0 ? ' (' + n + ')' : '');
    });
    renderMe();
    var list = S.ui.panel.querySelector('.dc-list');
    var items = visibleThreads();
    if (!items.length) {
      list.innerHTML = '<div class="dc-empty">' + clippyArt() + '<div>No comments here yet.<br>Turn on comment mode and click anywhere on the screen.</div></div>';
      return;
    }
    list.innerHTML = '';
    var cv = currentView();
    items.forEach(function (t) {
      var first = t.comments[0] || { body: '', created_by: t.created_by, created_at: t.created_at };
      var onView = onThisView(t, cv);
      var item = el(
        '<div class="dc-item">' +
          '<div class="dc-avatar" style="background:' + colorFor(first.created_by) + '">' + esc(initials(first.created_by)) + '</div>' +
          '<div class="dc-item__main">' +
            '<div class="dc-item__text">' + esc(first.body) + '</div>' +
            '<div class="dc-item__meta">' +
              '<span>' + esc(first.created_by) + '</span><span>\u00b7</span>' +
              '<span>' + esc(timeAgo(first.created_at)) + '</span>' +
              (t.comments.length > 1 ? '<span>\u00b7</span><span>' + t.comments.length + ' replies</span>' : '') +
              '<span class="dc-chip' + (onView ? '' : ' dc-chip--nav') + '">' + (onView ? '' : '\u2197 ') + esc(t.route || '/') + '</span>' +
              (t.git_sha ? '<span class="dc-chip">' + esc(shortSha(t.git_sha)) + '</span>' : '') +
              (t.resolved ? '<span class="dc-chip dc-chip--res">Resolved</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>'
      );
      item.addEventListener('click', function () { focusThread(t); });
      list.appendChild(item);
    });
  }

  // Identity row at the bottom of the panel: shows + lets you change your name.
  function renderMe() {
    if (!S.ui.panel) return;
    var box = S.ui.panel.querySelector('.dc-me');
    if (!box) return;
    box.innerHTML =
      '<span class="dc-me__txt">You: <b>' + esc(S.name || 'not set') + '</b></span>' +
      '<button class="dc-b dc-b--ghost" data-rename>Change name</button>';
    box.querySelector('[data-rename]').addEventListener('click', startRename);
  }
  function startRename() {
    var box = S.ui.panel && S.ui.panel.querySelector('.dc-me');
    if (!box) return;
    box.innerHTML =
      '<input class="dc-input dc-me__input" maxlength="' + LIMITS.name + '" placeholder="Your name" />' +
      '<div class="dc-actions"><button class="dc-b dc-b--ghost" data-cancel>Cancel</button>' +
      '<button class="dc-b dc-b--primary" data-save>Save</button></div>';
    var inp = box.querySelector('.dc-me__input');
    inp.value = S.name || '';
    setTimeout(function () { inp.focus(); inp.select(); }, 0);
    box.querySelector('[data-cancel]').addEventListener('click', renderMe);
    box.querySelector('[data-save]').addEventListener('click', function () { commitRename(inp.value); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') commitRename(inp.value);
      else if (e.key === 'Escape') { e.stopPropagation(); renderMe(); }
    });
  }
  function commitRename(val) {
    var newName = normalizedName(val);
    if (!newName || newName === S.name) { renderMe(); return; }
    var old = S.name;
    setName(newName);
    Promise.resolve(S.store.renameAuthor(old, newName)).then(function () {
      return refresh();
    }).then(function () {
      renderMe();
      if (S.activeThreadId && S.ui.pop) {
        var t = S.threads.find(function (x) { return x.id === S.activeThreadId; });
        if (t) { var r = resolveAnchor(t.anchor); renderThreadPopover(t, r.x, r.y); }
      }
    }).catch(function (e) { alert('Could not change name: ' + e.message); });
  }

  function scrollAnchorIntoView(anchor, pos, behavior) {
    if (pos && pos.node && pos.node.scrollIntoView) {
      try {
        pos.node.scrollIntoView({ block: 'center', inline: 'center', behavior: behavior });
        return;
      } catch (e) {}
    }
    var scroller = pos && pos.scrollNode;
    var context = anchor && anchor.scrollContext;
    if (scroller && context) {
      var left = clamp(context.contentX - scroller.clientWidth / 2, 0,
        Math.max(0, scroller.scrollWidth - scroller.clientWidth));
      var top = clamp(context.contentY - scroller.clientHeight / 2, 0,
        Math.max(0, scroller.scrollHeight - scroller.clientHeight));
      try {
        scroller.scrollTo({ left: left, top: top, behavior: behavior });
        return;
      } catch (e) {
        scroller.scrollLeft = left;
        scroller.scrollTop = top;
        return;
      }
    }
    if (pos) {
      window.scrollTo({
        left: Math.max(0, pos.x + window.scrollX - window.innerWidth / 2),
        top: Math.max(0, pos.y + window.scrollY - window.innerHeight / 2),
        behavior: behavior
      });
    }
  }

  function focusThread(t) {
    var cv = currentView();
    // If the comment lives on another view, try to go there and deep-link it.
    if (!onThisView(t, cv)) {
      var v = threadView(t) || {};
      var route = t.route || '/';
      var search = v.s != null ? v.s : '';
      var appHash = v.h != null ? v.h : '';
      var urlDiffers = normRoute(route) !== normRoute(cv.pathname) ||
        search !== cv.search || appHash !== cv.hash;
      if (urlDiffers) {
        // Records can come from imports or a remote store. Navigate only to a
        // normalized same-origin path; otherwise keep the thread readable here.
        var target = safeThreadNavigationPath(t);
        if (target) {
          location.href = target;
          return;
        }
        console.warn('[design-comments] ignored unsafe thread navigation target.');
      }
      // Same URL but a different in-app (state-based) view we can't reach via
      // the address bar. Best effort: open it inline so it stays readable.
    }
    closePanel();
    var pos = resolveAnchor(t.anchor);
    scrollAnchorIntoView(t.anchor, pos, 'smooth');
    setTimeout(function () {
      var p = resolveAnchor(t.anchor);
      openThread(t.id, p.x, p.y);
    }, 320);
  }

  // After a cross-page redirect, reopen the linked thread on load.
  function openFromHash() {
    var m = /dc-thread=([A-Za-z0-9_-]+)/.exec(location.hash || '');
    if (!m) return;
    var id = m[1];
    // Remove only our token from the URL, preserving any genuine app hash.
    try { history.replaceState(null, '', location.pathname + location.search + cleanHash(location.hash)); } catch (e) {}
    var t = S.threads.find(function (x) { return x.id === id; });
    if (!t) return;
    var pos = resolveAnchor(t.anchor);
    scrollAnchorIntoView(t.anchor, pos, 'auto');
    setTimeout(function () {
      var p = resolveAnchor(t.anchor);
      openThread(t.id, p.x, p.y);
    }, 350);
  }

  // --------------------------------------------------------------------------
  // Refresh + global listeners
  // --------------------------------------------------------------------------
  function updateBadge() {
    var open = S.threads.filter(function (t) { return !t.resolved; }).length;
    S.ui.badge.textContent = open;
    S.ui.badge.hidden = open === 0;
  }
  function applyThreads(threads) {
    S.threads = threads;
    updateBadge();
    renderPins();
    if (S.ui.panel && S.ui.panel.classList.contains('open')) renderPanel();
  }
  function probeSharedStore(sharedStore, fallbackStore) {
    return sharedStore.getThreads().then(function (threads) {
      return { store: sharedStore, online: true, threads: threads, error: null };
    }).catch(function (error) {
      return { store: fallbackStore, online: false, threads: null, error: error };
    });
  }
  function refresh() {
    return S.store.getThreads().then(function (threads) {
      applyThreads(threads);
    }).catch(function (err) {
      console.warn('[design-comments] load failed:', err.message);
      if (S.store === S.sharedStore && S.localStore) {
        S.store = S.localStore;
        S.online = false;
        applyStatus();
        if (S.pollTimer) {
          clearInterval(S.pollTimer);
          S.pollTimer = null;
        }
        console.warn('[design-comments] shared store unavailable; continuing offline.');
        return S.store.getThreads().then(applyThreads);
      }
    });
  }

  function onDocClickCapture(e) {
    if (!S.commentMode) return;
    var path = e.composedPath ? e.composedPath() : [];
    if (path.indexOf(S.host) !== -1) return; // our own UI
    e.preventDefault();
    e.stopPropagation();
    var target = null;
    for (var i = 0; i < path.length; i++) {
      if (path[i] instanceof Element && !isCommentNode(path[i])) { target = path[i]; break; }
    }
    target = target || document.elementFromPoint(e.clientX, e.clientY) || document.body;
    var anchor = computeAnchor(target, e.clientX, e.clientY);
    openComposer(e.clientX, e.clientY, anchor);
  }

  var rafPending = false;
  function scheduleReposition() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () { rafPending = false; repositionPins(); });
  }

  // Primary anchoring mechanism: a requestAnimationFrame loop that re-syncs every
  // pin to its target element's live on-screen position. This tracks the element
  // no matter what moves it — window scroll, an inner scroll container, momentum,
  // or layout shifts — without relying on scroll events (which don't bubble and
  // are easy to miss for nested scrollers). Runs only while pins are visible and
  // the tab is active, then stops on its own.
  var reposRaf = null;
  function repositionLoop() {
    repositionPins();
    if (document.hidden || !S.ui.overlay || S.ui.overlay.childElementCount === 0) {
      reposRaf = null;
      return;
    }
    reposRaf = requestAnimationFrame(repositionLoop);
  }
  function ensureRepositionLoop() {
    if (reposRaf == null && !document.hidden && S.ui.overlay && S.ui.overlay.childElementCount > 0) {
      reposRaf = requestAnimationFrame(repositionLoop);
    }
  }

  function attachGlobalListeners() {
    document.addEventListener('click', onDocClickCapture, true);
    // Belt-and-suspenders nudges (the rAF loop above is the primary mechanism):
    // capture phase also catches scrolls inside nested containers, and resize
    // triggers an immediate re-sync.
    window.addEventListener('scroll', scheduleReposition, { passive: true, capture: true });
    window.addEventListener('resize', scheduleReposition, { passive: true });
    // Resume the loop when the tab becomes visible again.
    document.addEventListener('visibilitychange', ensureRepositionLoop);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (S.ui.composer) closeComposer();
        else if (S.ui.pop) closePopover();
        else if (S.commentMode) setCommentMode(false);
        else closePanel();
      }
    });
    // Detect SPA navigations (pushState/replaceState don't fire popstate).
    patchHistory();
    window.addEventListener('popstate', onRouteMaybeChanged);
    window.addEventListener('dc:locationchange', onRouteMaybeChanged);
    // Hash changes can both signal a (hash-router) view change and carry our
    // own deep-link token after a same-document navigation.
    window.addEventListener('hashchange', function () { onRouteMaybeChanged(); openFromHash(); });
    var mo = new MutationObserver(debounce(function () { onRouteMaybeChanged(); scheduleReposition(); }, 200));
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'data-dc-view']
    });
  }
  function patchHistory() {
    if (history.__dcPatched) return;
    history.__dcPatched = true;
    ['pushState', 'replaceState'].forEach(function (m) {
      var orig = history[m];
      history[m] = function () {
        var rv = orig.apply(this, arguments);
        try { window.dispatchEvent(new Event('dc:locationchange')); } catch (e) {}
        return rv;
      };
    });
  }
  function debounce(fn, ms) {
    var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  // --------------------------------------------------------------------------
  // Public API + bootstrap
  // --------------------------------------------------------------------------
  function init(userConfig) {
    if (S.cfg) return; // already initialised
    var cfg = resolveConfig(userConfig);
    if (!cfg.enabled) { S.cfg = cfg; return; }
    if (!cfg.projectKey || cfg.projectKey.length > LIMITS.projectKey) {
      console.error('[design-comments] projectKey must contain 1\u2013' + LIMITS.projectKey + ' characters.');
      return;
    }
    S.cfg = cfg;
    S.name = getName();
    // Local dev is always offline. A deployed demo is marked online only after
    // an authenticated Supabase read succeeds; a failed probe keeps local mode.
    S.isLocal = isLocalEnv();
    S.online = false;
    S.localStore = new LocalStore(S.cfg.projectKey);
    S.store = S.localStore;
    buildUI();
    attachGlobalListeners();
    lastViewKey = currentViewKey();
    var wantsShared = !S.isLocal && !!(S.cfg.supabaseUrl && S.cfg.supabaseAnonKey);
    if (wantsShared) {
      S.sharedStore = new SupabaseStore(S.cfg);
      probeSharedStore(S.sharedStore, S.localStore).then(function (result) {
        S.store = result.store;
        S.online = result.online;
        applyStatus();
        if (result.online) {
          applyThreads(result.threads);
          S.pollTimer = setInterval(refresh, 15000);
        } else {
          console.warn('[design-comments] Supabase connectivity check failed; continuing offline:',
            result.error && result.error.message);
          return refresh();
        }
      }).then(openFromHash);
    } else {
      refresh().then(openFromHash);
    }
    console.info('[design-comments] ready (' +
      (wantsShared ? 'checking Supabase connectivity' :
        (S.isLocal ? 'offline \u2014 local dev' : 'offline \u2014 no backend')) +
      ', project "' + S.cfg.projectKey + '")');
  }

  window.CommentApp = Object.assign(window.CommentApp || {}, {
    version: '0.3.0',
    init: init,
    refresh: refresh,
    toggle: function () { setCommentMode(!S.commentMode); },
    openPanel: openPanel
  });
  if (window.__COMMENT_APP_TEST__ === true) {
    window.CommentApp.__test = {
      LocalStore: LocalStore,
      SupabaseStore: SupabaseStore,
      normalizeStoredData: normalizeStoredData,
      prepareImport: prepareImport,
      probeSharedStore: probeSharedStore,
      safeThreadNavigationPath: safeThreadNavigationPath
    };
  }

  // Auto-init unless explicitly disabled (data-auto="false").
  var auto = !(CURRENT_SCRIPT && CURRENT_SCRIPT.dataset && CURRENT_SCRIPT.dataset.auto === 'false');
  if (auto) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})();

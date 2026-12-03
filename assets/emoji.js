// New emoji on old devices (3 Dec 2026, Ahmed: the picture for X «x-ray» 🩻 was empty on a laptop).
// Emoji added in 2020 or later (Emoji 13+) are missing on Windows 10 and older phones, so they show nothing.
// This script swaps each of them for a small picture kept in assets/emoji/ (Twemoji, CC-BY 4.0), on every device,
// including text that pages draw later (MutationObserver). Add a code to LIST and its SVG to assets/emoji/ for a new one.
(function(){
  if (window.clubEmoji) return; window.clubEmoji = 1;
  var LIST = ['1fa86','1fa9f','1f9ad','1fab4','1fad6','1faa8','1fab6','1faa2','1fa7b','1f6df','1fa9c','1fad3','1fad2','1fad8','1fab5'];
  var me = document.currentScript && document.currentScript.src; if (!me) return;
  var base = new URL('emoji/', me).href, set = {}, cls = '';
  LIST.forEach(function(h){ var c = String.fromCodePoint(parseInt(h, 16)); set[c] = h; cls += c; });
  var RE = new RegExp('(' + LIST.map(function(h){ return String.fromCodePoint(parseInt(h, 16)); }).join('|') + ')\\uFE0F?', 'gu');
  var SKIP = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, SELECT:1, OPTION:1, CANVAS:1, svg:1, SVG:1, TITLE:1, NOSCRIPT:1 };
  function has(t){ RE.lastIndex = 0; return RE.test(t); }
  function swap(node){
    var t = node.nodeValue; if (!t || !has(t)) return;
    var p = node.parentNode; if (!p || SKIP[p.nodeName] || p.isContentEditable) return;
    var frag = document.createDocumentFragment(), last = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      var im = document.createElement('img'); im.className = 'club-emj'; im.alt = m[1]; im.draggable = false;
      im.src = base + set[m[1]] + '.svg'; frag.appendChild(im); last = m.index + m[0].length;
    }
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag, node);
  }
  function walk(root){
    if (!root) return;
    if (root.nodeType === 3) return swap(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) if (has(n.nodeValue)) todo.push(n);
    todo.forEach(swap);
  }
  function start(){
    var st = document.createElement('style');
    st.textContent = 'img.club-emj{height:1.1em;width:1.1em;vertical-align:-.17em;display:inline-block;margin:0 .03em;pointer-events:none}';
    document.head.appendChild(st);
    walk(document.body);
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if (m.type === 'characterData') swap(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

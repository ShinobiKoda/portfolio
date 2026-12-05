/**
 * Height of the *large* viewport (mobile toolbars retracted), in CSS px.
 *
 * Full-screen canvases sized from `innerHeight` get stretched by the
 * browser while the mobile address bar slides in and out, because the
 * resize event only lands once scrolling stops. Sizing them to the large
 * viewport (CSS `100lvh`) instead keeps them stable: the part below the
 * toolbar is simply off-screen until the toolbar hides.
 */
export function largeViewportHeight() {
  if (typeof document === "undefined") return 0;
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const lvh = probe.offsetHeight;
  probe.remove();
  // browsers without lvh report 0 for an unknown unit
  return Math.max(lvh, window.innerHeight);
}

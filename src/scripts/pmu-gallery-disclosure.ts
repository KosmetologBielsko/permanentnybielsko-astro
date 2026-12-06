// Only larger screens collapse the extra photos. Without JS the entire gallery is visible.
const desktop = window.matchMedia("(min-width: 641px) and (orientation: landscape), (min-width: 1025px)");

document.querySelectorAll<HTMLButtonElement>(".gallery-more-toggle").forEach((button) => {
  const photos = document.getElementById(button.getAttribute("aria-controls")!);
  if (!photos) return;
  let expanded = false;

  const sync = () => {
    button.hidden = !desktop.matches;
    photos.hidden = desktop.matches && !expanded;
    button.setAttribute("aria-expanded", String(!photos.hidden));
  };

  button.addEventListener("click", () => {
    expanded = !expanded;
    sync();
  });
  desktop.addEventListener("change", sync);
  sync();
});

const grid = document.querySelector("#card-grid");

// 1. Your card data (edit or expand this array)
const cardsData = [
  {
    id: 1,
    title: "Timer milestone",
    desc: "Add milestone to your timer.",
    href: "projects/timermilestone/index.html",
    bg_image: "projects/timermilestone/preview.png",
  },
];

grid.innerHTML = cardsData
  .map(
    (card) => `
  <a class="card" href="${card.href}">
    ${card.bg_image ? `<img class="card-thumb" src="${card.bg_image}" alt="${card.title} preview." loading="lazy">` : ""}
    <div class="card-body">
      <h2>${card.title}</h2>
      <p>${card.desc}</p>
    </div>
  </a>
`,
  )
  .join("");

// 3. Handle clicks via Event Delegation
grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;

  // If the inner button was clicked, run a separate action
  if (e.target.classList.contains("card-btn")) {
    e.stopPropagation();
    alert(`Button triggered on: ${card.dataset.title}`);
    return;
  }

  // Toggle selection on the clicked card (single-select mode)
  document.querySelectorAll(".card.selected").forEach((c) => {
    if (c !== card) c.classList.remove("selected");
  });
  card.classList.toggle("selected");

  // Update header status
  const active = document.querySelector(".card.selected");
  statusText.textContent = active ? active.dataset.title : "None";
});

// The program of the page: draws a button per topic and shows the chosen one.
(function () {
  var chips = document.getElementById("chips"), card = document.getElementById("card");
  function show(t) {
    card.innerHTML = "<h2>" + T(t.title, t.titleL2) + "</h2><p>" + t.text + "</p>";
    Array.prototype.forEach.call(chips.children, function (c) { c.classList.toggle("on", c.getAttribute("data-id") === t.id); });
  }
  TOPICS.forEach(function (t) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("data-id", t.id); b.textContent = T(t.title, t.titleL2);
    b.onclick = function () { show(t); };
    chips.appendChild(b);
  });
  show(TOPICS[0]);
})();

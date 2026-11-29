(function () {
  "use strict";

  const JOIN_CODE = "19740611";
  const form = document.getElementById("join-form");
  const input = document.getElementById("join-code");
  const error = document.getElementById("join-error");

  if (!form || !input) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.replace(/\D/g, "");

    if (value === JOIN_CODE) {
      window.location.href = "true-ending.html";
      return;
    }

    if (error) error.hidden = false;
    input.focus();
    input.select();
  });

  input.addEventListener("input", () => {
    if (error) error.hidden = true;
  });
})();
